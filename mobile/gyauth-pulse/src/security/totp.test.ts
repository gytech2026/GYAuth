import { describe, expect, it } from 'vitest';
import { decodeBase32, encodeBase32, generateTotp, generateTotpFromUri, parseTotpUri, totpTiming } from './totp';

const ascii = (text: string) => new TextEncoder().encode(text);

describe('Standard TOTP (RFC 6238)', () => {
  it('decodes/encodes base32 and rejects malformed secrets', () => {
    expect(encodeBase32(ascii('12345678901234567890'))).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(new TextDecoder().decode(decodeBase32('gezd gnbv-gy3t qojq gezd gnbv gy3t qojq'))).toBe('12345678901234567890');
    expect(() => decodeBase32('not-base32!')).toThrow();
    expect(() => decodeBase32('')).toThrow();
  });

  it('matches SHA-1 RFC 6238 test vector (T=59, 8 digits)', async () => {
    const secret = ascii('12345678901234567890');
    expect(await generateTotp(secret, { time: 59, digits: 8, algorithm: 'SHA1' })).toBe('94287082');
    expect(await generateTotp(secret, { time: 1111111109, digits: 8, algorithm: 'SHA1' })).toBe('07081804');
  });

  it('matches SHA-256 and SHA-512 RFC 6238 test vectors (T=59, 8 digits)', async () => {
    expect(await generateTotp(ascii('12345678901234567890123456789012'), { time: 59, digits: 8, algorithm: 'SHA256' })).toBe('46119246');
    expect(await generateTotp(ascii('1234567890123456789012345678901234567890123456789012345678901234'), { time: 59, digits: 8, algorithm: 'SHA512' })).toBe('90693936');
  });

  it('parses standard otpauth TOTP URI including issuer, algorithm, digits and period', () => {
    const secret = encodeBase32(ascii('12345678901234567890'));
    const parsed = parseTotpUri(`otpauth://totp/Acme%20Corp:alice%40acme.example?secret=${secret}&issuer=Acme%20Corp&algorithm=SHA256&digits=8&period=45`);
    expect(parsed.issuer).toBe('Acme Corp');
    expect(parsed.account).toBe('alice@acme.example');
    expect(parsed.algorithm).toBe('SHA256');
    expect(parsed.digits).toBe(8);
    expect(parsed.period).toBe(45);
    expect(parsed.secret).toEqual(ascii('12345678901234567890'));
  });

  it('generates from a parsed provisioning URI and reports timing', async () => {
    const uri = 'otpauth://totp/GYAuth:demo?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&algorithm=SHA1&digits=6&period=30';
    const result = await generateTotpFromUri(uri, 59);
    expect(result.provisioning.issuer).toBe('GYAuth');
    expect(result.code).toMatch(/^[0-9]{6}$/);
    expect(result.remaining).toBe(1);
    expect(totpTiming(30, 30)).toEqual({ remaining: 30, progress: 0 });
    expect(totpTiming(31, 30)).toEqual({ remaining: 29, progress: 1 / 30 });
  });

  it('rejects non-TOTP, missing or weak secrets and unsupported parameters', () => {
    expect(() => parseTotpUri('otpauth://hotp/GYAuth:demo?secret=GEZDGNBVGY3TQOJQ&counter=1')).toThrow();
    expect(() => parseTotpUri('https://example.test/qr?secret=abc')).toThrow();
    expect(() => parseTotpUri('otpauth://totp/GYAuth:demo?issuer=GYAuth')).toThrow();
    expect(() => parseTotpUri('otpauth://totp/GYAuth:demo?secret=ABC')).toThrow();
    expect(() => parseTotpUri('otpauth://totp/GYAuth:demo?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&algorithm=MD5')).toThrow();
    expect(() => parseTotpUri('otpauth://totp/GYAuth:demo?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&digits=7')).toThrow();
    expect(() => parseTotpUri('otpauth://totp/GYAuth:demo?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&period=5')).toThrow();
  });
});
