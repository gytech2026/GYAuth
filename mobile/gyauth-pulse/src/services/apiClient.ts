/**
 * Typed client for the implemented GYAuth Mobile API v1 (private backend).
 * This module performs real HTTPS JSON requests. It does not store tokens itself:
 * callers must supply Keystore-backed storage integration (NOT implemented yet).
 */

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_expires_in: number;
}

export interface MobileDevice {
  id: number;
  device_id: string;
  name: string;
  platform: string;
  app_version: string;
  status: 'active' | 'revoked' | string;
  created_at: string;
  last_seen_at: string;
  revoked_at: string | null;
  current?: boolean;
}

export interface ActivityItem { id: number; event: string; created_at: string }

export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly requestId: string | null = null) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  getTokens?: () => TokenPair | null;
  onTokens?: (tokens: TokenPair | null) => void | Promise<void>;
  onSessionExpired?: () => void | Promise<void>;
}

type JsonRecord = Record<string, unknown>;
interface ApiEnvelope { success?: boolean; data?: unknown; error?: { code?: string; message?: string } | null; request_id?: string }

/** Base URL from Vite env, default production HTTPS endpoint. Override in staging; never embed secrets. */
export function defaultApiBaseUrl(): string {
  const configured = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_GYAUTH_API_BASE_URL;
  return (configured || 'https://gyauth.great-site.net/api/v1').replace(/\/+$/, '');
}

export class GYAuthApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private readonly getTokens?: () => TokenPair | null;
  private readonly onTokens?: (tokens: TokenPair | null) => void | Promise<void>;
  private readonly onSessionExpired?: () => void | Promise<void>;
  private refreshInFlight: Promise<TokenPair | null> | null = null;

  constructor(options: ApiClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? defaultApiBaseUrl()).replace(/\/+$/, '');
    // Bound fetch to the global object to avoid Illegal invocation in browsers.
    this.fetchImpl = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
    this.timeoutMs = options.timeoutMs ?? 15000;
    this.getTokens = options.getTokens; this.onTokens = options.onTokens; this.onSessionExpired = options.onSessionExpired;
  }

  private async raw(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body: JsonRecord | undefined, token: string | null, allowRefresh: boolean): Promise<{ data: unknown; status: number }> {
    if (this.baseUrl.toLowerCase().startsWith('http://') && !this.baseUrl.toLowerCase().startsWith('http://127.0.0.1') && !this.baseUrl.toLowerCase().startsWith('http://localhost')) throw new Error('GYAuth API requires HTTPS');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      let response: Response;
      try {
        response = await this.fetchImpl(this.baseUrl + path, {
          method, signal: controller.signal,
          headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        });
      } catch (error) {
        throw new ApiError(0, 'NETWORK_ERROR', controller.signal.aborted ? 'The request timed out.' : 'Could not reach GYAuth.', null);
      }
      let envelope: ApiEnvelope | null = null;
      try { envelope = await response.json() as ApiEnvelope; } catch { envelope = null; }
      if (response.status === 401 && allowRefresh && token && this.getTokens?.()?.refresh_token) {
        const fresh = await this.refreshOnce();
        if (fresh) return this.raw(method, path, body, fresh.access_token, false);
        await this.onSessionExpired?.();
      }
      if (!response.ok || !envelope?.success) {
        throw new ApiError(response.status, envelope?.error?.code ?? 'HTTP_ERROR', envelope?.error?.message ?? 'The request could not be processed.', envelope?.request_id ?? null);
      }
      return { data: envelope.data, status: response.status };
    } finally { clearTimeout(timer); }
  }

  private async refreshOnce(): Promise<TokenPair | null> {
    if (this.refreshInFlight) return this.refreshInFlight;
    this.refreshInFlight = (async () => {
      const refreshToken = this.getTokens?.()?.refresh_token;
      if (!refreshToken) return null;
      try {
        const { data } = await this.raw('POST', '/auth/refresh', { refresh_token: refreshToken }, null, false);
        const pair = data as TokenPair;
        if (!pair || typeof pair.access_token !== 'string' || typeof pair.refresh_token !== 'string') return null;
        await this.onTokens?.(pair);
        return pair;
      } catch { await this.onTokens?.(null); return null; }
      finally { this.refreshInFlight = null; }
    })();
    return this.refreshInFlight;
  }

  async request<T>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: JsonRecord, requiresAuth = true): Promise<T> {
    const token = requiresAuth ? this.getTokens?.()?.access_token ?? null : null;
    const { data } = await this.raw(method, path, body, token, requiresAuth);
    return data as T;
  }

  // Pairing
  completePairing(payload: JsonRecord): Promise<TokenPair & { device: MobileDevice }> {
    return this.request('POST', '/auth/pairing/complete', payload, false);
  }
  // Account
  getAccount(): Promise<{ id: string; email: string; display_name: string; email_verified: boolean; created_at: string }> { return this.request('GET', '/account'); }
  getSecurity(): Promise<{ totp_enabled: boolean; recovery_codes_remaining: number; email_verified: boolean; google_linked: boolean; account_locked: boolean }> { return this.request('GET', '/account/security'); }
  getAuthMethods(): Promise<{ password: boolean; google: boolean; totp: boolean }> { return this.request('GET', '/account/auth-methods'); }
  getActivity(limit = 20, beforeId?: number): Promise<{ items: ActivityItem[]; next_before_id: number | null }> { const q = new URLSearchParams({ limit: String(limit), ...(beforeId ? { before_id: String(beforeId) } : {}) }); return this.request('GET', `/account/activity?${q}`); }
  // Devices
  getDevices(): Promise<{ devices: MobileDevice[] }> { return this.request('GET', '/devices'); }
  getCurrentDevice(): Promise<MobileDevice> { return this.request('GET', '/devices/current'); }
  renameCurrentDevice(name: string): Promise<MobileDevice> { return this.request('PATCH', '/devices/current', { name }); }
  revokeCurrentDevice(): Promise<{ revoked: boolean; device_id: number }> { return this.request('DELETE', '/devices/current'); }
  revokeDevice(deviceId: number): Promise<{ revoked: boolean; device_id: number }> { return this.request('DELETE', `/devices/${deviceId}`); }
  // QR login (mobile side)
  scanQrLogin(qrPayload: string): Promise<{ transaction_id: string; status: string; expires_at: string; browser: { user_agent_summary: string; ip_prefix: string | null }; created_at: string }> { return this.request('POST', '/qr-login/scan', { qr_payload: qrPayload }); }
  approveQrLogin(transactionId: string): Promise<{ transaction_id: string; status: string }> { return this.request('POST', `/qr-login/${transactionId}/approve`, {}); }
  rejectQrLogin(transactionId: string): Promise<{ transaction_id: string; status: string }> { return this.request('POST', `/qr-login/${transactionId}/reject`, {}); }
  getLoginRequests(params: { limit?: number; beforeId?: number; status?: string } = {}): Promise<{ items: Array<Record<string, unknown>>; next_before_id: number | null }> { const q = new URLSearchParams(); if (params.limit) q.set('limit', String(params.limit)); if (params.beforeId) q.set('before_id', String(params.beforeId)); if (params.status) q.set('status', params.status); return this.request('GET', `/login-requests${q.size ? `?${q}` : ''}`); }
  getLoginRequest(transactionId: string): Promise<Record<string, unknown>> { return this.request('GET', `/login-requests/${transactionId}`); }
  // Session
  logout(): Promise<{ logged_out: boolean }> { return this.request('POST', '/auth/logout', {}); }
  logoutAll(): Promise<{ logged_out_all: boolean }> { return this.request('POST', '/auth/logout-all', {}); }
  revokeOtherSessions(): Promise<{ revoked_other_sessions: boolean }> { return this.request('POST', '/auth/revoke-other-sessions', {}); }
}
