/** Safe parser for GYAuth QR Web Sign-In payloads (never an approval by itself). */

export interface GyauthLoginQr {
  kind: 'gyauth-login';
  transactionId: string;
  secret: string;
  raw: string;
}

export function parseGyauthLoginQr(value: string): GyauthLoginQr {
  const raw = value.trim();
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error('QR code is not a GYAuth login code'); }
  if (url.protocol !== 'gyauth:' || url.hostname !== 'qr-login' || url.pathname !== '' || url.username || url.password || url.port) throw new Error('QR code is not a GYAuth login code');
  const keys = [...url.searchParams.keys()];
  if (keys.length !== 2 || !keys.includes('t') || !keys.includes('s')) throw new Error('QR code is not a GYAuth login code');
  const transactionId = url.searchParams.get('t') ?? '';
  const secret = url.searchParams.get('s') ?? '';
  if (!/^[a-f0-9]{32}$/.test(transactionId) || !/^[A-Za-z0-9_-]{32,100}$/.test(secret)) throw new Error('QR code is not a valid GYAuth login code');
  return { kind: 'gyauth-login', transactionId, secret, raw };
}

/** Classify scanned QR type; TOTP parsing itself remains in security/totp.ts. */
export function classifyQr(value: string): 'gyauth-login' | 'totp' | 'unknown' {
  const raw = value.trim().toLowerCase();
  if (raw.startsWith('gyauth://qr-login?')) return 'gyauth-login';
  if (raw.startsWith('otpauth://totp/')) return 'totp';
  return 'unknown';
}
