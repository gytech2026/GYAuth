import { useState } from 'react';
import { APP_VERSION, BrandMark, OFFICIAL_WEBSITE } from './components/Brand';
import { Icon } from './components/Icons';
import { LanguageSelect } from './components/LanguageSelect';
import { Sheet } from './components/Sheet';
import { formalText, type FormalKey } from './formalText';
import type { ThemePreference, TextSizePreference } from './types';
import { useDemo } from './state/DemoContext';
import { TotpPanel } from './ui/TotpPanel';

type MainTab = 'auth' | 'requests' | 'activity' | 'settings';
type Panel = 'devices' | 'help' | 'privacy' | 'licenses' | null;
type IconName = Parameters<typeof Icon>[0]['name'];

const tabs: { id: MainTab; key: FormalKey; icon: IconName }[] = [
  { id: 'auth', key: 'authTitle', icon: 'auth' },
  { id: 'requests', key: 'requestsTitle', icon: 'requests' },
  { id: 'activity', key: 'activityTitle', icon: 'activity' },
  { id: 'settings', key: 'settingsTitle', icon: 'settings' },
];

const themes: { value: ThemePreference; key: FormalKey; icon: IconName }[] = [
  { value: 'system', key: 'themeSystem', icon: 'monitor' },
  { value: 'light', key: 'themeLight', icon: 'sun' },
  { value: 'dark', key: 'themeDark', icon: 'moon' },
];

const textSizes: { value: TextSizePreference; key: FormalKey }[] = [
  { value: 'normal', key: 'textSizeNormal' },
  { value: 'large', key: 'textSizeLarge' },
];

function Toggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: (value: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch${checked ? ' is-on' : ''}`} onClick={() => onChange(!checked)}>
      <span className="switch-thumb" />
    </button>
  );
}

/**
 * Reusable product interface shell. It deliberately has no auth engine:
 * unavailable services say so instead of showing sample accounts or simulated success.
 */
export default function App() {
  const { state, dispatch, language } = useDemo();
  const [tab, setTab] = useState<MainTab>('auth');
  const [panel, setPanel] = useState<Panel>(null);
  const ft = (key: FormalKey) => formalText[language][key];
  const preferences = state.preferences;
  const goTab = (next: MainTab) => { setPanel(null); setTab(next); };
  const activeTab: MainTab = panel === 'devices' || panel === 'help' ? 'settings' : tab;

  return (
    <div className="pulse-viewport">
      <div className="pulse-app-shell">
        <header className="app-topbar">
          <div className="app-brand" aria-label={`GYAuth Authentication App — ${ft('preview')}`}>
            <BrandMark size={35} />
            <span className="app-brand-words"><strong>GYAuth <em>Authentication App</em></strong></span>
            <span className="demo-pill">{ft('preview')}</span>
          </div>
        </header>

        <main id="pulse-main" className="app-main" tabIndex={-1}>
          {panel === 'help' ? (
            <HelpPanel ft={ft} onBack={() => setPanel(null)} />
          ) : panel === 'devices' ? (
            <DevicesPanel ft={ft} onBack={() => setPanel(null)} />
          ) : tab === 'settings' ? (
            <SettingsPanel ft={ft} onOpenDevices={() => setPanel('devices')} onOpenHelp={() => setPanel('help')} onOpenPrivacy={() => setPanel('privacy')} onOpenLicenses={() => setPanel('licenses')} />
          ) : tab === 'requests' ? (
            <UnavailablePage ft={ft} icon="requests" title={ft('requestsTitle')} body={ft('requestsBody')} />
          ) : tab === 'activity' ? (
            <UnavailablePage ft={ft} icon="activity" title={ft('activityTitle')} body={ft('activityBody')} />
          ) : (
            <AuthenticatorHome ft={ft} />
          )}
        </main>

        <nav className="bottom-nav" aria-label="GYAuth Authentication App">
          {tabs.map((item) => {
            const active = activeTab === item.id;
            return (
              <button key={item.id} type="button" className={`bottom-nav-item${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => goTab(item.id)}>
                <span className="bottom-nav-icon"><Icon name={item.icon} size={23} /></span>
                <span>{ft(item.key)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {panel === 'privacy' && (
        <Sheet title={ft('privacyTitle')} onClose={() => setPanel(null)}><p className="sheet-copy">{ft('privacyBody')}</p></Sheet>
      )}
      {panel === 'licenses' && (
        <Sheet title={ft('licensesTitle')} onClose={() => setPanel(null)}><p className="sheet-copy">{ft('licensesBody')}</p></Sheet>
      )}
    </div>
  );
}

function PreviewBanner({ ft }: { ft: (key: FormalKey) => string }) {
  return (
    <section className="formal-banner" aria-label={ft('bannerTitle')}>
      <span className="formal-banner-icon"><Icon name="lock" size={20} /></span>
      <div><strong>{ft('bannerTitle')}</strong><p>{ft('bannerBody')}</p></div>
    </section>
  );
}

function AuthenticatorHome({ ft }: { ft: (key: FormalKey) => string }) {
  const { state } = useDemo();
  const [showTotp, setShowTotp] = useState(false);
  // The reusable account-list rendering exists for future reviewed providers.
  // In this preview the list is always empty; no fictional accounts are seeded.
  const accounts = state.accounts;
  if (showTotp) return <TotpPanel onBack={() => setShowTotp(false)} />;
  return (
    <div className="page-stack formal-page">
      <header className="page-heading page-heading-plain">
        <div><p className="eyebrow">{ft('preview')} · GYAuth</p><h1>{ft('authTitle')}</h1><p>{ft('authSubtitle')}</p></div>
      </header>
      <PreviewBanner ft={ft} />
      <button type="button" className="button button-primary button-large button-full" onClick={() => setShowTotp(true)}><Icon name="auth" size={19} /> Open TOTP authenticator</button>
      <section className="settings-card formal-accounts" aria-labelledby="formal-accounts-title">
        <div className="formal-section-head"><h2 id="formal-accounts-title">{ft('accountsLabel')}</h2><span className="formal-status-pill">{ft('notConnected')}</span></div>
        {accounts.length === 0 ? (
          <div className="formal-empty-state">
            <span className="permission-icon"><Icon name="auth" size={32} /></span>
            <h3>{ft('authEmptyTitle')}</h3>
            <p>{ft('authEmptyBody')}</p>
          </div>
        ) : (
          <ul className="formal-account-list">{accounts.map((account) => <li key={account.id}><span>{account.label}</span></li>)}</ul>
        )}
        <button type="button" className="button button-secondary button-large button-full formal-disabled-button" disabled aria-disabled="true">
          <Icon name="plus" size={18} /> {ft('addUnavailable')}
        </button>
        <p className="field-hint formal-hint">{ft('addUnavailableHint')}</p>
      </section>
    </div>
  );
}

function UnavailablePage({ ft, icon, title, body }: { ft: (key: FormalKey) => string; icon: IconName; title: string; body: string }) {
  return (
    <div className="page-stack formal-page">
      <header className="page-heading page-heading-plain"><div><p className="eyebrow">{ft('preview')} · GYAuth</p><h1>{title}</h1></div></header>
      <PreviewBanner ft={ft} />
      <section className="settings-card formal-unavailable-card" aria-live="polite">
        <span className="permission-icon is-error"><Icon name={icon} size={31} /></span>
        <span className="formal-status-pill">{ft('unavailable')}</span>
        <h2>{ft('notConnected')}</h2>
        <p>{body}</p>
      </section>
    </div>
  );
}

function SettingsPanel({ ft, onOpenDevices, onOpenHelp, onOpenPrivacy, onOpenLicenses }: {
  ft: (key: FormalKey) => string; onOpenDevices: () => void; onOpenHelp: () => void; onOpenPrivacy: () => void; onOpenLicenses: () => void;
}) {
  const { state, dispatch } = useDemo();
  const preferences = state.preferences;
  return (
    <div className="page-stack settings-page formal-page">
      <header className="page-heading page-heading-plain"><div><p className="eyebrow">{ft('preview')} · GYAuth</p><h1>{ft('settingsTitle')}</h1><p>{ft('settingsSubtitle')}</p></div></header>

      <section className="settings-card" aria-labelledby="formal-appearance">
        <h2 id="formal-appearance"><span className="section-icon"><Icon name="sun" size={18} /></span>{ft('appearance')}</h2>
        <div className="setting-block">
          <span className="field-label" id="formal-theme-label">{ft('theme')}</span>
          <div className="option-grid option-grid-3" role="group" aria-labelledby="formal-theme-label">
            {themes.map((theme) => (
              <button key={theme.value} type="button" className={`option-button${preferences.theme === theme.value ? ' is-active' : ''}`} aria-pressed={preferences.theme === theme.value} onClick={() => dispatch({ type: 'SET_THEME', theme: theme.value })}>
                <Icon name={theme.icon} size={20} /> {ft(theme.key)}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-block">
          <LanguageSelect label={ft('language')} />
          <p className="field-hint">{ft('languageHint')}</p>
        </div>
      </section>

      <section className="settings-card" aria-labelledby="formal-accessibility">
        <h2 id="formal-accessibility"><span className="section-icon"><Icon name="eye" size={18} /></span>{ft('accessibility')}</h2>
        <div className="setting-row">
          <div><strong>{ft('reduceMotion')}</strong><p>{ft('reduceMotionHint')}</p></div>
          <Toggle checked={preferences.reduceMotion} label={ft('reduceMotion')} onChange={(value) => dispatch({ type: 'SET_REDUCE_MOTION', value })} />
        </div>
        <div className="setting-block">
          <span className="field-label" id="formal-text-size">{ft('textSize')}</span>
          <div className="segmented-control" role="group" aria-labelledby="formal-text-size">
            {textSizes.map((size) => (
              <button key={size.value} type="button" className={preferences.textSize === size.value ? 'is-active' : ''} aria-pressed={preferences.textSize === size.value} onClick={() => dispatch({ type: 'SET_TEXT_SIZE', textSize: size.value })}>{ft(size.key)}</button>
            ))}
          </div>
          <p className="field-hint">{ft('textSizeHint')}</p>
        </div>
      </section>

      <section className="settings-card formal-unavailable-inline" aria-labelledby="formal-notifications">
        <h2 id="formal-notifications"><span className="section-icon"><Icon name="bell" size={18} /></span>{ft('notificationsTitle')}</h2>
        <p className="section-note"><strong>{ft('unavailable')}:</strong> {ft('notificationsBody')}</p>
      </section>

      <section className="settings-card settings-links" aria-label={ft('moreTitle')}>
        <button type="button" className="settings-link-row" onClick={onOpenDevices}>
          <span className="section-icon"><Icon name="tablet" size={19} /></span>
          <span className="settings-link-copy"><strong>{ft('devicesTitle')}</strong><small>{ft('devicesLinkDesc')}</small></span><Icon name="chevron-right" size={19} />
        </button>
        <button type="button" className="settings-link-row" onClick={onOpenHelp}>
          <span className="section-icon"><Icon name="help" size={19} /></span>
          <span className="settings-link-copy"><strong>{ft('helpLink')}</strong><small>{ft('helpLinkDesc')}</small></span><Icon name="chevron-right" size={19} />
        </button>
      </section>

      <section className="settings-card settings-about" aria-label={ft('helpTitle')}>
        <button type="button" className="settings-link-row" onClick={onOpenPrivacy}><span className="section-icon"><Icon name="shield" size={19} /></span><span className="settings-link-copy"><strong>{ft('privacy')}</strong></span><Icon name="chevron-right" size={19} /></button>
        <button type="button" className="settings-link-row" onClick={onOpenLicenses}><span className="section-icon"><Icon name="info" size={19} /></span><span className="settings-link-copy"><strong>{ft('licenses')}</strong></span><Icon name="chevron-right" size={19} /></button>
        <div className="about-meta"><span>{ft('versionLabel')} <strong>{APP_VERSION}</strong></span><span className="demo-pill">{ft('preview')}</span></div>
        <p className="about-build">{ft('buildLabel')}</p>
      </section>
    </div>
  );
}

function DevicesPanel({ ft, onBack }: { ft: (key: FormalKey) => string; onBack: () => void }) {
  return (
    <div className="page-stack formal-page">
      <button type="button" className="back-button" onClick={onBack}><Icon name="chevron-left" size={19} /> {ft('back')}</button>
      <header className="page-heading page-heading-plain"><div><p className="eyebrow">{ft('preview')} · GYAuth</p><h1>{ft('devicesTitle')}</h1></div></header>
      <section className="settings-card formal-unavailable-card">
        <span className="permission-icon is-error"><Icon name="tablet" size={31} /></span>
        <span className="formal-status-pill">{ft('notConnected')}</span>
        <h2>{ft('recoveryTitle')}</h2>
        <p>{ft('devicesBody')}</p>
        <p>{ft('recoveryBody')}</p>
      </section>
    </div>
  );
}

function HelpPanel({ ft, onBack }: { ft: (key: FormalKey) => string; onBack: () => void }) {
  return (
    <div className="page-stack formal-page">
      <button type="button" className="back-button" onClick={onBack}><Icon name="chevron-left" size={19} /> {ft('back')}</button>
      <header className="page-heading page-heading-plain"><div><p className="eyebrow">{ft('preview')} · GYAuth</p><h1>{ft('helpTitle')}</h1><p>{ft('helpSubtitle')}</p></div></header>
      <section className="settings-card formal-help-card">
        <h2><span className="section-icon"><Icon name="info" size={18} /></span>{ft('setupTitle')}</h2>
        <p>{ft('setupBody')}</p>
      </section>
      <section className="settings-card formal-help-card">
        <h2><span className="section-icon"><Icon name="shield" size={18} /></span>{ft('otherTitle')}</h2>
        <p>{ft('otherBody')}</p>
      </section>
      <section className="settings-card formal-help-card">
        <h2><span className="section-icon"><Icon name="alert" size={18} /></span>{ft('statusTitle')}</h2>
        <p>{ft('statusBody')}</p>
      </section>
      <a className="button button-secondary button-large button-full" href={OFFICIAL_WEBSITE} target="_blank" rel="noopener noreferrer"><Icon name="external" size={18} /> {ft('officialWebsite')}</a>
    </div>
  );
}
