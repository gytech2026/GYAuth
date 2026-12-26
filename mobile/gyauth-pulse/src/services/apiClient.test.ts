import { describe, expect, it, vi } from 'vitest';
import { ApiError, GYAuthApiClient, type TokenPair } from './apiClient';
import { classifyQr, parseGyauthLoginQr } from '../security/qr';

const tokens: TokenPair = { access_token: 'gat_old_access_token_1234567890', refresh_token: 'grt_old_refresh_token_1234567890', token_type: 'Bearer', expires_in: 900, refresh_expires_in: 2592000 };
const fresh: TokenPair = { access_token: 'gat_new_access_token_1234567890', refresh_token: 'grt_new_refresh_token_1234567890', token_type: 'Bearer', expires_in: 900, refresh_expires_in: 2592000 };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('GYAuthApiClient (real fetch contract)', () => {
  it('parses GYAuth login QR and distinguishes TOTP/unknown payloads', () => {
    const raw = 'gyauth://qr-login?t=0123456789abcdef0123456789abcdef&s=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
    const parsed = parseGyauthLoginQr(raw);
    expect(parsed.transactionId).toHaveLength(32);
    expect(parsed.kind).toBe('gyauth-login');
    expect(classifyQr(raw)).toBe('gyauth-login');
    expect(classifyQr('otpauth://totp/Acme:alice?secret=GEZDGNBVGY3TQOJQ')).toBe('totp');
    expect(classifyQr('https://evil.test/?t=x')).toBe('unknown');
    expect(() => parseGyauthLoginQr('gyauth://qr-login?t=abc&s=x')).toThrow();
    expect(() => parseGyauthLoginQr(raw + '&extra=1')).toThrow();
    expect(() => parseGyauthLoginQr('otpauth://totp/Acme:alice?secret=x')).toThrow();
  });

  it('sends JSON with Bearer token and returns typed data', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer ' + tokens.access_token);
      return json(200, { success: true, data: { id: 'u-1', email: 'owner@example.test', display_name: 'Owner', email_verified: true, created_at: '2026-12-26T00:00:00Z' }, error: null, request_id: 'r1' });
    });
    const client = new GYAuthApiClient({ baseUrl: 'https://staging.example.invalid/api/v1', fetchImpl: fetchImpl as unknown as typeof fetch, getTokens: () => tokens });
    const account = await client.getAccount();
    expect(account.email).toBe('owner@example.test');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('refreshes once on 401, rotates tokens and retries the original request', async () => {
    let active = tokens;
    const onTokens = vi.fn((next: TokenPair | null) => { if (next) active = next; });
    const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        expect(JSON.parse(String(init?.body))).toEqual({ refresh_token: tokens.refresh_token });
        expect((init?.headers as Record<string, string>).Authorization).toBeUndefined();
        return json(200, { success: true, data: fresh, error: null, request_id: 'r2' });
      }
      const auth = (init?.headers as Record<string, string>).Authorization;
      if (auth === 'Bearer ' + tokens.access_token) return json(401, { success: false, data: null, error: { code: 'UNAUTHENTICATED', message: 'Authentication required.' }, request_id: 'r3' });
      expect(auth).toBe('Bearer ' + fresh.access_token);
      return json(200, { success: true, data: { revoked: true, device_id: 1 }, error: null, request_id: 'r4' });
    });
    const client = new GYAuthApiClient({ baseUrl: 'https://staging.example.invalid/api/v1', fetchImpl: fetchImpl as unknown as typeof fetch, getTokens: () => active, onTokens });
    const result = await client.revokeDevice(1);
    expect(result.revoked).toBe(true);
    expect(onTokens).toHaveBeenCalledWith(fresh);
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('does not loop when refresh fails and clears session', async () => {
    const onTokens = vi.fn(); const onExpired = vi.fn();
    const fetchImpl = vi.fn(async (input: RequestInfo | URL) => String(input).endsWith('/auth/refresh')
      ? json(401, { success: false, data: null, error: { code: 'TOKEN_REUSED', message: 'Session revoked. Please pair again.' }, request_id: 'r5' })
      : json(401, { success: false, data: null, error: { code: 'UNAUTHENTICATED', message: 'Authentication required.' }, request_id: 'r6' }));
    const client = new GYAuthApiClient({ baseUrl: 'https://staging.example.invalid/api/v1', fetchImpl: fetchImpl as unknown as typeof fetch, getTokens: () => tokens, onTokens, onSessionExpired: onExpired });
    await expect(client.getDevices()).rejects.toMatchObject({ status: 401, code: 'UNAUTHENTICATED' });
    expect(onTokens).toHaveBeenCalledWith(null);
    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('maps structured API errors and network/timeout failures without leaking tokens', async () => {
    const fetchImpl = vi.fn(async () => json(403, { success: false, data: null, error: { code: 'FORBIDDEN', message: 'This request is bound to another device.' }, request_id: 'req-7' }));
    const client = new GYAuthApiClient({ baseUrl: 'https://staging.example.invalid/api/v1', fetchImpl: fetchImpl as unknown as typeof fetch, getTokens: () => tokens });
    await expect(client.approveQrLogin('0123456789abcdef0123456789abcdef')).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN', requestId: 'req-7' });
    const offline = new GYAuthApiClient({ baseUrl: 'https://staging.example.invalid/api/v1', fetchImpl: vi.fn(async () => { throw new TypeError('offline'); }) as unknown as typeof fetch, getTokens: () => tokens });
    const error = await offline.getAccount().catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe('NETWORK_ERROR');
    expect(String(error.message)).not.toContain('gat_');
  });

  it('rejects plaintext HTTP API base URLs', async () => {
    const client = new GYAuthApiClient({ baseUrl: 'http://gyauth.example.test/api/v1', fetchImpl: vi.fn() as unknown as typeof fetch });
    await expect(client.getAccount()).rejects.toThrow('requires HTTPS');
  });
});
