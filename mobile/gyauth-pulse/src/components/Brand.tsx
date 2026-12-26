export const APP_VERSION = '1.0.0-preview.2';
export const OFFICIAL_WEBSITE = 'https://gyauth.great-site.net';
export const OFFICIAL_SECURITY_URL = 'https://gyauth.great-site.net/account/security';

export function BrandMark({ size = 36, className = '' }: { size?: number; className?: string }) {
  return <img className={`pulse-brand-mark ${className}`} src="/icons/icon.svg" width={size} height={size} alt="" aria-hidden="true" draggable={false} />;
}

export function BrandLockup({ compact = false, subtitle }: { compact?: boolean; subtitle?: string }) {
  return (
    <span className={`brand-lockup${compact ? ' is-compact' : ''}`}>
      <BrandMark size={compact ? 34 : 42} />
      <span className="brand-words">
        <span className="brand-name">GYAuth <strong>Authentication App</strong></span>
        {!compact && subtitle && <span className="brand-sub">{subtitle}</span>}
      </span>
    </span>
  );
}
