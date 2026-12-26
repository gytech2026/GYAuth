export function formatDateTime(timestamp: number, locale: string, now: number = Date.now()): string {
  const date = new Date(timestamp);
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(locale, {
    month: 'short', day: 'numeric', year: sameYear ? undefined : 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(date);
}

export function formatTime(timestamp: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(timestamp));
}

export function formatShortDate(timestamp: number, locale: string, now: number = Date.now()): string {
  const date = new Date(timestamp);
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(locale, {
    month: 'short', day: 'numeric', year: sameYear ? undefined : 'numeric',
  }).format(date);
}

export function formatRelative(timestamp: number, locale: string, now: number = Date.now()): string {
  const diff = timestamp - now;
  const abs = Math.abs(diff);
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  if (abs < 60_000) return formatter.format(0, 'second');
  if (abs < 3_600_000) return formatter.format(Math.round(diff / 60_000), 'minute');
  if (abs < 86_400_000) return formatter.format(Math.round(diff / 3_600_000), 'hour');
  return formatter.format(Math.round(diff / 86_400_000), 'day');
}

export function minutesUntil(timestamp: number, now: number = Date.now()): number {
  return Math.max(0, Math.ceil((timestamp - now) / 60_000));
}

export function localDayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export type DayGroup = 'today' | 'yesterday' | 'earlier';

export function dayGroupFor(timestamp: number, now: number): DayGroup {
  const key = localDayKey(timestamp);
  if (key === localDayKey(now)) return 'today';
  if (key === localDayKey(now - 86_400_000)) return 'yesterday';
  return 'earlier';
}
