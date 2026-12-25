'use client';

import { useRef, useState } from 'react';
import { PROFILE, SOCIAL } from '@/data/portfolioData';

const LINKEDIN = SOCIAL.find((s) => s.name === 'LinkedIn').url;
const MAX_MESSAGE = 1000; // must match the API
const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const RULES = {
  name(value) {
    if (value.length < 2) return 'Enter your name, at least 2 characters.';
    if (value.length > 100) return 'Use 100 characters or fewer for your name.';
    return '';
  },
  email(value) {
    return EMAIL.test(value) && value.length <= 150
      ? ''
      : 'Enter an email address I can reply to, like name@example.com.';
  },
  message(value) {
    if (value.length < 10) return 'Write at least 10 characters.';
    if (value.length > MAX_MESSAGE) return `Shorten your message to ${MAX_MESSAGE} characters.`;
    return '';
  },
};
const EMPTY = { name: '', email: '', message: '' };

export default function ContactForm({ canSend: canSendInitially }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [failure, setFailure] = useState('');
  const [canSend, setCanSend] = useState(canSendInitially);
  const [copied, setCopied] = useState('');
  const form = useRef(null);
  const outcome = useRef(null);

  const tell = (next, message = '') => {
    setStatus(next);
    setFailure(message);
    requestAnimationFrame(() => outcome.current?.focus());
  };

  const change = ({ target: { name, value } }) => {
    setValues((v) => ({ ...v, [name]: value }));
    setCopied('');
    if (errors[name]) setErrors((e) => ({ ...e, [name]: RULES[name](value.trim()) }));
  };

  const check = (fields) => {
    const found = Object.fromEntries(fields.map((f) => [f, RULES[f](values[f].trim())]));
    setErrors(found);
    const first = fields.find((f) => found[f]);
    if (first) form.current.elements[first].focus();
    return !first;
  };

  async function copyMessage() {
    if (!check(['message'])) return;
    const text = [values.message.trim(), values.name.trim()].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Message copied. Paste it into a LinkedIn message or an email.');
    } catch {
      form.current.elements.message.select();
      setCopied('Your browser blocked copying. The message is selected, so you can copy it yourself.');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (status === 'sending') return;
    if (!canSend) {
      copyMessage();
      return;
    }
    if (!check(['name', 'email', 'message'])) return;

    setStatus('sending');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, website: form.current.elements.website.value }),
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok) {
        tell('sent');
        return;
      }
      if (data.code === 'email_not_configured') setCanSend(false);
      tell('failed', data.error || 'Something went wrong, so your message was not sent.');
    } catch {
      tell('failed', 'I couldn’t confirm that your message was sent. Check your connection and try again.');
    }
  }

  const field = (name) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: change,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });
  const problem = (name) =>
    errors[name] && (
      <p className="field-error" id={`contact-${name}-error`}>
        {errors[name]}
      </p>
    );

  return (
      <div className="contact-main">
        {status === 'sent' ? (
          <div className="notice" ref={outcome} tabIndex={-1}>
            <h3>Message sent</h3>
            <p>
              Thank you, {values.name.trim()}. I’ll reply to {values.email.trim()}.
            </p>
            <button
              className="button"
              type="button"
              onClick={() => {
                setValues(EMPTY);
                setStatus('idle');
                requestAnimationFrame(() => form.current?.elements.name.focus());
              }}
            >
              Write another message
            </button>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} noValidate>
            {status === 'failed' && (
              <div className="notice" ref={outcome} tabIndex={-1} role="alert">
                <h3>Your message is still here</h3>
                <p>{failure}</p>
                <p>
                  You can also copy it and send it on <a href={LINKEDIN}>LinkedIn</a> or by email to{' '}
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>.
                </p>
                {canSend && (
                  <button className="button quiet" type="button" onClick={copyMessage}>
                    Copy message
                  </button>
                )}
              </div>
            )}
            {!canSend && status !== 'failed' && (
              <div className="notice">
                <p>
                  This form can’t send email yet. Write your message here, copy it, then send it on{' '}
                  <a href={LINKEDIN}>LinkedIn</a> or by email to{' '}
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>.
                </p>
              </div>
            )}

            <div className="field">
              <label htmlFor="contact-name">Your name</label>
              <input {...field('name')} type="text" autoComplete="name" maxLength={100} required />
              {problem('name')}
            </div>
            {canSend && (
              <div className="field">
                <label htmlFor="contact-email">Your email</label>
                <input {...field('email')} type="email" autoComplete="email" maxLength={150} required />
                {problem('email')}
              </div>
            )}
            <div className="field">
              <label htmlFor="contact-message">Your message</label>
              <textarea {...field('message')} rows={5} maxLength={MAX_MESSAGE} required />
              {problem('message')}
            </div>
            {/* Bots fill this in. People never see it. */}
            <div className="trap" aria-hidden="true">
              <label htmlFor="contact-website">Leave this empty</label>
              <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <button className="button" type="submit" aria-disabled={status === 'sending'}>
              {canSend ? (status === 'sending' ? 'Sending' : 'Send message') : 'Copy message'}
            </button>
            <p className="copied" role="status">
              {copied}
            </p>
          </form>
        )}
      </div>
  );
}
