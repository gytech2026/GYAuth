const PERIOD_MS = 30_000;

/**
 * Deterministic, clock-driven DEMO code. It is derived only from a public demo
 * identifier and the local 30-second window, not from any secret or server.
 * This is not TOTP and must never be used for authentication.
 */
export function demoCodeFor(accountId: string, now: number, periodMs = PERIOD_MS): string {
  const step = Math.floor(now / periodMs);
  const input = `${accountId}:${step}:gyauth-pulse-demo`;
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x45d9f3b);
  hash ^= hash >>> 16;
  return String((hash >>> 0) % 1_000_000).padStart(6, '0');
}

export function periodSeconds(periodMs = PERIOD_MS): number {
  return Math.round(periodMs / 1000);
}

export function secondsLeft(now: number, periodMs = PERIOD_MS): number {
  const periodSecondsValue = periodMs / 1000;
  return periodSecondsValue - (Math.floor(now / 1000) % periodSecondsValue);
}

export function groupCode(code: string): string {
  return code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
}
