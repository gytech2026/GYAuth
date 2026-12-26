/**
 * Standard RFC 6238 TOTP engine using Web Crypto (SHA-1/SHA-256/SHA-512).
 * Pure helpers; storage and UI integration are intentionally separate.
 */

export type TotpAlgorithm = 'SHA1' | 'SHA256' | 'SHA512';

export interface TotpProvisioning {
  kind: 'totp';
  issuer: string;
  account: string;
  secret: Uint8Array;
  algorithm: TotpAlgorithm;
  digits: 6 | 8;
  period: number;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/** Decode RFC 4648 base32 (spaces, hyphens and trailing = allowed). Throws on invalid input. */
export function decodeBase32(input: string): Uint8Array {
  const clean = input.toUpperCase().replace(/[\s-]/g, '').replace(/=+$/g, '');
  if (clean === '' || /[^A-Z2-7]/.test(clean)) throw new Error('Invalid base32 secret');
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    const value = ALPHABET.indexOf(char);
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
      buffer &= (1 << bits) - 1;
    }
  }
  if (bits > 0 && (buffer & ((1 << bits) - 1)) !== 0) throw new Error('Invalid base32 padding');
  if (bytes.length === 0) throw new Error('Empty secret');
  return Uint8Array.from(bytes);
}

export function encodeBase32(bytes: Uint8Array): string {
  let out = '';
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += ALPHABET[(buffer >>> bits) & 31];
    }
  }
  if (bits > 0) out += ALPHABET[(buffer << (5 - bits)) & 31];
  return out;
}

/**
 * Parse a standard otpauth://totp provisioning URI. Rejects HOTP, missing/empty
 * secret, unsupported algorithms, digits other than 6/8, or unreasonable periods.
 */
export function parseTotpUri(uri: string): TotpProvisioning {
  let url: URL;
  try { url = new URL(uri.trim()); } catch { throw new Error('Invalid provisioning URI'); }
  if (url.protocol !== 'otpauth:') throw new Error('Only otpauth:// provisioning URIs are supported');
  if (url.hostname.toLowerCase() !== 'totp') throw new Error('Only TOTP provisioning URIs are supported');
  const label = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
  if (!label) throw new Error('Missing account label');
  const parts = label.split(':');
  const paramIssuer = url.searchParams.get('issuer') ?? '';
  const issuer = parts.length > 1 ? parts.slice(0, -1).join(':').trim() : paramIssuer.trim();
  const account = (parts.length > 1 ? parts[parts.length - 1] : parts[0]).trim();
  if (!account) throw new Error('Missing account label');
  const secretText = url.searchParams.get('secret');
  if (!secretText) throw new Error('Missing TOTP secret');
  const secret = decodeBase32(secretText);
  if (secret.length < 10) throw new Error('TOTP secret is too short');
  const algorithmRaw = (url.searchParams.get('algorithm') ?? 'SHA1').toUpperCase().replace('-', '');
  if (!['SHA1', 'SHA256', 'SHA512'].includes(algorithmRaw)) throw new Error('Unsupported TOTP algorithm');
  const digits = Number(url.searchParams.get('digits') ?? '6');
  if (digits !== 6 && digits !== 8) throw new Error('TOTP digits must be 6 or 8');
  const period = Number(url.searchParams.get('period') ?? '30');
  if (!Number.isInteger(period) || period < 15 || period > 120) throw new Error('TOTP period must be 15-120 seconds');
  return { kind: 'totp', issuer, account, secret, algorithm: algorithmRaw as TotpAlgorithm, digits, period };
}

/** Generate an RFC 6238 code for a Unix time (seconds). */
export async function generateTotp(secret: Uint8Array, options: { time: number; digits?: 6 | 8; period?: number; algorithm?: TotpAlgorithm }): Promise<string> {
  const digits = options.digits ?? 6;
  const period = options.period ?? 30;
  const algorithm = options.algorithm ?? 'SHA1';
  if (secret.length === 0) throw new Error('Empty TOTP secret');
  if (!Number.isFinite(options.time) || options.time < 0) throw new Error('Invalid time');
  if (!Number.isInteger(digits) || (digits !== 6 && digits !== 8)) throw new Error('TOTP digits must be 6 or 8');
  if (!Number.isInteger(period) || period <= 0) throw new Error('Invalid TOTP period');
  const counter = Math.floor(options.time / period);
  const webCryptoHash = algorithm === 'SHA1' ? 'SHA-1' : algorithm === 'SHA256' ? 'SHA-256' : 'SHA-512';
  const key = await crypto.subtle.importKey('raw', secret as BufferSource, { name: 'HMAC', hash: { name: webCryptoHash } }, false, ['sign']);
  const message = new Uint8Array(8);
  let remaining = counter;
  for (let i = 7; i >= 0; i -= 1) { message[i] = remaining & 0xff; remaining = Math.floor(remaining / 256); }
  const digest = new Uint8Array(await crypto.subtle.sign('HMAC', key, message));
  const offset = digest[digest.length - 1] & 0x0f;
  const binary = ((digest[offset] & 0x7f) << 24) | (digest[offset + 1] << 16) | (digest[offset + 2] << 8) | digest[offset + 3];
  return String(binary % 10 ** digits).padStart(digits, '0');
}

/** Seconds remaining and progress (0..1) for a period at a unix time. */
export function totpTiming(time: number, period = 30): { remaining: number; progress: number } {
  const phase = ((time % period) + period) % period;
  return { remaining: Math.max(0, Math.ceil(period - phase)), progress: phase / period };
}

export async function generateTotpFromUri(uri: string, time: number): Promise<{ code: string; provisioning: TotpProvisioning; remaining: number }> {
  const provisioning = parseTotpUri(uri);
  const code = await generateTotp(provisioning.secret, { time, digits: provisioning.digits, period: provisioning.period, algorithm: provisioning.algorithm });
  return { code, provisioning, remaining: totpTiming(time, provisioning.period).remaining };
}
