/** Server only. True when a real Resend key is present. */
export function canSendEmail() {
  const key = process.env.RESEND_API_KEY;
  return Boolean(key && !key.startsWith('re_your_'));
}
