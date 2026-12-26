import type { ReactNode, SVGProps } from 'react';
import type { DemoService, ServiceGlyph } from '../types';

type IconName =
  | 'search' | 'star' | 'more' | 'plus' | 'copy' | 'check' | 'clock' | 'chevron-right' | 'chevron-left'
  | 'close' | 'bell' | 'auth' | 'requests' | 'activity' | 'settings' | 'phone' | 'tablet' | 'laptop'
  | 'shield' | 'help' | 'info' | 'globe' | 'external' | 'trash' | 'edit' | 'refresh' | 'wifi-off'
  | 'alert' | 'moon' | 'sun' | 'monitor' | 'check-circle' | 'x-circle' | 'hourglass' | 'lock' | 'eye' | 'camera';

const paths: Record<IconName, ReactNode> = {
  search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></>,
  star: <path d="m12 3.5 2.55 5.17 5.7.83-4.13 4.02.98 5.68L12 16.52 6.9 19.2l.98-5.68L3.75 9.5l5.7-.83L12 3.5Z"/>,
  more: <><circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  copy: <><rect x="8" y="8" width="11" height="12" rx="2.2"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v9A2.5 2.5 0 0 0 6.5 18H8"/></>,
  check: <path d="m5 12.5 4.3 4.3L19 7"/>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7.2v5l3.2 2"/></>,
  'chevron-right': <path d="m9 5 7 7-7 7"/>,
  'chevron-left': <path d="m15 5-7 7 7 7"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7Z"/><path d="M10 20h4"/></>,
  auth: <><path d="M12 2.8 20 7v5.2c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4.2Z"/><path d="M12 8.5v3.2l2.5 1.8"/></>,
  requests: <><path d="M4 9.5h3.2l1.7-3h6.2l1.7 3H20v8.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.5Z"/><path d="M8.5 14.5h7M12 11v7"/></>,
  activity: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5v5h5"/><path d="M12 8v4.4l3 1.8"/></>,
  settings: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></>,
  phone: <><rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M10.5 18.2h3"/></>,
  tablet: <><rect x="4.5" y="3.2" width="15" height="17.6" rx="2.2"/><path d="M11 17.5h2"/></>,
  laptop: <><rect x="4.5" y="5" width="15" height="10.5" rx="1.8"/><path d="M2.8 18.7h18.4"/></>,
  shield: <><path d="M12 2.8 20 7v5.2c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7l8-4.2Z"/><path d="m8.7 12 2.2 2.2 4.4-4.4"/></>,
  help: <><circle cx="12" cy="12" r="8.8"/><path d="M9.7 9.4a2.5 2.5 0 1 1 3.8 2.1c-.9.5-1.5 1-1.5 2.1"/><circle cx="12" cy="16.9" r=".8" fill="currentColor" stroke="none"/></>,
  info: <><circle cx="12" cy="12" r="8.8"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r=".8" fill="currentColor" stroke="none"/></>,
  globe: <><circle cx="12" cy="12" r="8.8"/><path d="M3.5 12h17M12 3.2c2.4 2.3 3.6 5.2 3.6 8.8s-1.2 6.5-3.6 8.8c-2.4-2.3-3.6-5.2-3.6-8.8S9.6 5.5 12 3.2Z"/></>,
  external: <><path d="M13 5h6v6M19 5l-8 8"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></>,
  trash: <><path d="M4 7h16M9 3.8h6M6.5 7l.8 12.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7M10 11v5.5M14 11v5.5"/></>,
  edit: <><path d="m4 20 1-4.2L16.2 4.6a2.1 2.1 0 0 1 3 3L8 18.8 4 20Z"/><path d="m14.5 6.5 3 3"/></>,
  refresh: <><path d="M20 7v5h-5"/><path d="M19.2 12A7.5 7.5 0 1 0 17 17.2"/></>,
  'wifi-off': <><path d="m3 3 18 18M8.5 14.3a5 5 0 0 1 6.2-.3M5.3 10.5a10.3 10.3 0 0 1 4.1-2.3M14.5 8.4a10.3 10.3 0 0 1 4.2 2.1M2.3 7.4A15 15 0 0 1 6.9 4.6M12 4a15 15 0 0 1 9.7 3.4M16.8 18.2a6.8 6.8 0 0 1 2.3 1.4"/><circle cx="12" cy="18.5" r="1" fill="currentColor" stroke="none"/></>,
  alert: <><path d="M12 3.6 21.2 19H2.8L12 3.6Z"/><path d="M12 9v4.2"/><circle cx="12" cy="16.3" r=".8" fill="currentColor" stroke="none"/></>,
  moon: <path d="M20.2 14.3A8.3 8.3 0 0 1 9.7 3.8a8.4 8.4 0 1 0 10.5 10.5Z"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.3M12 19.2v2.3M21.5 12h-2.3M4.8 12H2.5M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6M18.7 18.7l-1.6-1.6M6.9 6.9 5.3 5.3"/></>,
  monitor: <><rect x="3.5" y="4.3" width="17" height="11.5" rx="2"/><path d="M8.5 20h7M12 15.8V20"/></>,
  'check-circle': <><circle cx="12" cy="12" r="8.8"/><path d="m8 12.2 2.8 2.8 5.2-5.5"/></>,
  'x-circle': <><circle cx="12" cy="12" r="8.8"/><path d="m9 9 6 6M15 9l-6 6"/></>,
  hourglass: <><path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5v3.2c0 2.2 2.2 3.5 4.5 5.3 2.3-1.8 4.5-3.1 4.5-5.3V3.5M7.5 20.5v-3.2c0-2.2 2.2-3.5 4.5-5.3 2.3 1.8 4.5 3.1 4.5 5.3v3.2"/></>,
  lock: <><rect x="5" y="10.2" width="14" height="10.3" rx="2.4"/><path d="M8 10.2V7.5a4 4 0 0 1 8 0v2.7"/><circle cx="12" cy="15.2" r="1" fill="currentColor" stroke="none"/></>,
  eye: <><path d="M2.5 12s3.5-6.2 9.5-6.2S21.5 12 21.5 12s-3.5 6.2-9.5 6.2S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/></>,
  camera: <><path d="M4 8h3.1l1.4-2h7l1.4 2H20a1.5 1.5 0 0 1 1.5 1.5v8.8A1.5 1.5 0 0 1 20 19.8H4a1.5 1.5 0 0 1-1.5-1.5V9.5A1.5 1.5 0 0 1 4 8Z"/><circle cx="12" cy="13.8" r="3.1"/></>,
};

export function Icon({ name, size = 22, strokeWidth = 1.8, ...rest }: { name: IconName; size?: number; strokeWidth?: number } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

const glyphPaths: Record<ServiceGlyph, ReactNode> = {
  leaf: <><path d="M19 4.5c-7.5.4-12.2 3-12.2 8.1 0 3.3 2.5 5.3 5.3 5.3 5.1 0 6.6-5.8 6.9-13.4Z"/><path d="M5 20c1.9-5.2 5.4-8.4 9.8-10.3"/></>,
  star: <path d="m12 3 2.7 5.5 6 .88-4.35 4.24 1.03 6L12 16.78l-5.38 2.84 1.03-6L3.3 9.38l6-.88L12 3Z"/>,
  sun: <><circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2.5M12 18.7v2.5M21.2 12h-2.5M5.3 12H2.8M18.5 5.5 16.7 7.3M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/></>,
  orbit: <><circle cx="12" cy="12" r="3.4"/><ellipse cx="12" cy="12" rx="9.2" ry="4.2" transform="rotate(-28 12 12)"/><circle cx="19.4" cy="7.2" r="1.4" fill="currentColor" stroke="none"/></>,
  harbor: <><path d="M12 3.5v16.2M7 8h10M5 14.5c.8 3 3.2 4.9 7 5.2 3.8-.3 6.2-2.2 7-5.2"/><circle cx="12" cy="5.7" r="1.6"/></>,
};

export function ServiceGlyphIcon({ glyph, size = 24 }: { glyph: ServiceGlyph; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {glyphPaths[glyph]}
    </svg>
  );
}

export function ServiceBadge({ service, size = 'md' }: { service: DemoService; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span
      className={`service-badge service-badge-${size}`}
      style={{ '--service-hue': service.hue, '--service-tint': service.tint } as React.CSSProperties}
      aria-hidden="true"
    >
      <ServiceGlyphIcon glyph={service.glyph} size={size === 'lg' ? 28 : size === 'sm' ? 18 : 23} />
    </span>
  );
}
