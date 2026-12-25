import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { canSendEmail } from '@/lib/email';

// ==============================================================================
// CONTACT ROUTE HANDLER (POST /api/contact)
// Production-grade security:
// 1. Honeypot trap: Silently drops automated spam bots
// 2. Server-side sanitization: Strips tags & escapes HTML to prevent XSS / injection
// 3. Length & RFC regex validation: Rejects malformed or oversized payloads
// 4. In-memory IP rate limiter: Prevents rapid-fire dispatch abuse
// 5. Secure environment variables: Keeps Resend credentials strictly server-side
// 6. Honest failure: without an email key it answers 503, never "sent"
// ==============================================================================

// Rate limiting: max 5 requests per 10 minutes per IP.
// Uses Upstash Redis (shared across serverless instances) when
// UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are set,
// otherwise falls back to a per-instance in-memory map.
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const MAX_BODY_BYTES = 10 * 1024;
const MAX_MESSAGE_LENGTH = 1000; // must match the client forms

/**
 * Collapses line breaks and tabs into single spaces (for single-line fields
 * such as the name, which ends up in the email subject line)
 */
function toSingleLine(str = '') {
  return str.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

/**
 * Returns the client IP, accepting only characters that can appear in an
 * IPv4/IPv6 address so a spoofed header can't inject anything downstream.
 */
function getClientIp(request) {
  const realIp = request.headers.get('x-real-ip');
  const forwarded = request.headers.get('x-forwarded-for');
  const candidate = (realIp || (forwarded ? forwarded.split(',')[0] : '') || '').trim();
  return /^[0-9a-fA-F:.]{2,45}$/.test(candidate) ? candidate : 'unknown';
}

/**
 * Strips HTML tags, trims whitespace, and strips control characters
 */
function sanitizeInput(str = '') {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<[^>]*>/g, '') // Strip HTML tags
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Strip control characters
    .trim();
}

/**
 * Escapes characters for safe HTML display in email templates
 */
function escapeHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Check and record IP rate limit
 */
async function isRateLimited(ip) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const key = `contact_rl:${ip}`;
      const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([
          ['INCR', key],
          ['EXPIRE', key, String(RATE_LIMIT_WINDOW_MS / 1000), 'NX'],
        ]),
        cache: 'no-store',
      });
      if (res.ok) {
        const [incr] = await res.json();
        return Number(incr?.result) > MAX_REQUESTS_PER_WINDOW;
      }
      console.warn('[RATE LIMIT] Upstash responded with status', res.status);
    } catch (err) {
      console.warn('[RATE LIMIT] Upstash unavailable, using in-memory fallback.', err?.message);
    }
  }
  return isRateLimitedInMemory(ip);
}

function isRateLimitedInMemory(ip) {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) || [];

  // Filter timestamps within the current sliding window
  const activeTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (activeTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateLimitMap.set(ip, activeTimestamps);
    return true;
  }

  activeTimestamps.push(now);
  rateLimitMap.set(ip, activeTimestamps);

  // Periodic cleanup to avoid memory leak
  if (rateLimitMap.size > 1000) {
    for (const [key, times] of rateLimitMap.entries()) {
      const valid = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (valid.length === 0) {
        rateLimitMap.delete(key);
      } else {
        rateLimitMap.set(key, valid);
      }
    }
  }

  return false;
}

export async function POST(request) {
  try {
    // 1. Identify client IP for rate limiting
    const clientIp = getClientIp(request);

    const declaredLength = Number(request.headers.get('content-length') || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'Payload too large.' },
        { status: 413 }
      );
    }

    if (await isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Too many messages. Please wait a few minutes and try again.',
        },
        { status: 429 }
      );
    }

    // 2. Parse request payload
    let body;
    try {
      // Content-Length can be missing or wrong, so measure what arrived.
      const raw = await request.text();
      if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
        return NextResponse.json({ ok: false, error: 'Payload too large.' }, { status: 413 });
      }
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { ok: false, error: 'The message could not be read.' },
        { status: 400 }
      );
    }

    const { name, email, message, website } = body || {};

    // 3. Honeypot Anti-Spam Check
    // If the hidden 'website' field was filled, it's an automated bot.
    // Silently return 200 OK without dispatching email.
    if (website && typeof website === 'string' && website.trim().length > 0) {
      console.warn(`[SECURITY] Honeypot triggered by bot from IP: ${clientIp}`);
      return NextResponse.json(
        { ok: true },
        { status: 200 }
      );
    }

    // 4. Sanitize inputs
    const cleanName = toSingleLine(sanitizeInput(name));
    const cleanEmail = toSingleLine(sanitizeInput(email));
    const cleanMessage = sanitizeInput(message);

    // 5. Validation constraints
    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json(
        { ok: false, error: 'Name must be at least 2 characters.' },
        { status: 400 }
      );
    }
    if (cleanName.length > 100) {
      return NextResponse.json(
        { ok: false, error: 'Name cannot exceed 100 characters.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail) || cleanEmail.length > 150) {
      return NextResponse.json(
        { ok: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (!cleanMessage || cleanMessage.length < 10) {
      return NextResponse.json(
        { ok: false, error: 'Message must be at least 10 characters.' },
        { status: 400 }
      );
    }
    if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { ok: false, error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.` },
        { status: 400 }
      );
    }

    // 6. Without a real key nothing can be delivered, so say so.
    if (!canSendEmail()) {
      console.warn('[CONTACT] RESEND_API_KEY is not set; a message could not be sent.');
      return NextResponse.json(
        {
          ok: false,
          code: 'email_not_configured',
          error: 'This form is not connected to email yet, so your message was not sent.',
        },
        { status: 503 }
      );
    }

    // 7. Dispatch email via Resend
    const resend = new Resend(process.env.RESEND_API_KEY);
    const toEmail = process.env.CONTACT_RECEIVER_EMAIL || 'khaled.engineer.dev@gmail.com';
    const fromEmail = process.env.CONTACT_SENDER_EMAIL || 'onboarding@resend.dev';

    const sentAt = new Date().toISOString();
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #35163f; background: #f6f9e8;">
        <h1 style="margin: 0 0 16px; font-size: 20px;">New message from your portfolio</h1>
        <p style="margin: 0 0 16px;">${escapeHtml(cleanName)} &lt;<a href="mailto:${escapeHtml(cleanEmail)}" style="color: #b01240;">${escapeHtml(cleanEmail)}</a>&gt;</p>
        <div style="padding: 16px; background: #ffffff; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(cleanMessage)}</div>
        <p style="margin: 16px 0 0; font-size: 12px;">Sent ${sentAt} from ${escapeHtml(clientIp)}</p>
      </div>
    `;

    const { data, error } = await resend.emails.send({
      from: `Portfolio <${fromEmail}>`,
      to: [toEmail],
      replyTo: cleanEmail,
      subject: `Portfolio message from ${cleanName}`,
      text: `From: ${cleanName} (${cleanEmail})\nDate: ${sentAt}\n\n${cleanMessage}`,
      html,
    });

    if (error) {
      console.error('[RESEND ERROR]', error);
      return NextResponse.json(
        { ok: false, error: 'The email service did not accept your message, so it was not sent.' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { ok: true, id: data?.id },
      { status: 200 }
    );
  } catch (err) {
    console.error('[CONTACT API UNHANDLED ERROR]', err);
    return NextResponse.json(
      { ok: false, error: 'Something went wrong on the server, so your message was not sent.' },
      { status: 500 }
    );
  }
}
