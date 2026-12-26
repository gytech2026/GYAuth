import { useState } from 'react';
import { APP_VERSION } from '../components/Brand';
import { Icon } from '../components/Icons';
import { LanguageSelect } from '../components/LanguageSelect';
import { Sheet } from '../components/Sheet';
import { useDemo } from '../state/DemoContext';
import type { DemoScenario, TextSizePreference, ThemePreference } from '../types';

type SettingsSheet = 'reset' | 'privacy' | 'licenses' | null;

interface SettingsPageProps {
  onOpenDevices: () => void;
  onOpenHelp: () => void;
}

const themes: { value: ThemePreference; key: 'settings.themeSystem' | 'settings.themeLight' | 'settings.themeDark'; icon: 'monitor' | 'sun' | 'moon' }[] = [
  { value: 'system', key: 'settings.themeSystem', icon: 'monitor' },
  { value: 'light', key: 'settings.themeLight', icon: 'sun' },
  { value: 'dark', key: 'settings.themeDark', icon: 'moon' },
];
const textSizes: { value: TextSizePreference; key: 'settings.textSizeNormal' | 'settings.textSizeLarge' }[] = [
  { value: 'normal', key: 'settings.textSizeNormal' },
  { value: 'large', key: 'settings.textSizeLarge' },
];
const scenarios: { value: DemoScenario; key: 'settings.scenarioNormal' | 'settings.scenarioEmpty' | 'settings.scenarioLoading' | 'settings.scenarioError' }[] = [
  { value: 'normal', key: 'settings.scenarioNormal' },
  { value: 'empty', key: 'settings.scenarioEmpty' },
  { value: 'loading', key: 'settings.scenarioLoading' },
  { value: 'error', key: 'settings.scenarioError' },
];

function Toggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: (value: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch${checked ? ' is-on' : ''}`} onClick={() => onChange(!checked)}>
      <span className="switch-thumb" />
    </button>
  );
}

export function SettingsPage({ onOpenDevices, onOpenHelp }: SettingsPageProps) {
  const { state, dispatch, t, notify } = useDemo();
  const preferences = state.preferences;
  const [sheet, setSheet] = useState<SettingsSheet>(null);

  const setNotification = (key: keyof typeof preferences.notifications, value: boolean) => {
    dispatch({ type: 'SET_NOTIFICATION', key, value });
    notify(t('settings.notifSaved'));
  };

  return (
    <div className="page-stack settings-page">
      <header className="page-heading page-heading-plain">
        <div>
          <p className="eyebrow"><span className="pulse-dot" aria-hidden="true" /> {t('app.localData')}</p>
          <h1>{t('settings.title')}</h1>
          <p>{t('settings.subtitle')}</p>
        </div>
      </header>

      <section className="settings-card" aria-labelledby="settings-appearance">
        <h2 id="settings-appearance"><span className="section-icon"><Icon name="sun" size={18} /></span>{t('settings.appearance')}</h2>
        <div className="setting-block">
          <span className="field-label" id="theme-label">{t('settings.theme')}</span>
          <div className="option-grid option-grid-3" role="group" aria-labelledby="theme-label">
            {themes.map((theme) => (
              <button key={theme.value} type="button" className={`option-button${preferences.theme === theme.value ? ' is-active' : ''}`} aria-pressed={preferences.theme === theme.value} onClick={() => dispatch({ type: 'SET_THEME', theme: theme.value })}>
                <Icon name={theme.icon} size={20} /> {t(theme.key)}
              </button>
            ))}
          </div>
        </div>
        <div className="setting-block">
          <LanguageSelect label={t('settings.language')} />
          <p className="field-hint">{t('settings.languageHint')}</p>
        </div>
      </section>

      <section className="settings-card" aria-labelledby="settings-accessibility">
        <h2 id="settings-accessibility"><span className="section-icon"><Icon name="eye" size={18} /></span>{t('settings.accessibility')}</h2>
        <div className="setting-row">
          <div><strong>{t('settings.reduceMotion')}</strong><p>{t('settings.reduceMotionHint')}</p></div>
          <Toggle checked={preferences.reduceMotion} label={t('settings.reduceMotion')} onChange={(value) => dispatch({ type: 'SET_REDUCE_MOTION', value })} />
        </div>
        <div className="setting-block">
          <span className="field-label" id="text-size-label">{t('settings.textSize')}</span>
          <div className="segmented-control" role="group" aria-labelledby="text-size-label">
            {textSizes.map((size) => (
              <button key={size.value} type="button" className={preferences.textSize === size.value ? 'is-active' : ''} aria-pressed={preferences.textSize === size.value} onClick={() => dispatch({ type: 'SET_TEXT_SIZE', textSize: size.value })}>
                {t(size.key)}
              </button>
            ))}
          </div>
          <p className="field-hint">{t('settings.textSizeHint')}</p>
        </div>
      </section>

      <section className="settings-card" aria-labelledby="settings-notifications">
        <h2 id="settings-notifications"><span className="section-icon"><Icon name="bell" size={18} /></span>{t('settings.notifications')}</h2>
        <p className="section-note">{t('settings.notificationsHint')}</p>
        {([
          ['requests', 'settings.notifRequests'],
          ['results', 'settings.notifResults'],
          ['security', 'settings.notifSecurity'],
        ] as const).map(([key, labelKey]) => (
          <div className="setting-row" key={key}>
            <strong>{t(labelKey)}</strong>
            <Toggle checked={preferences.notifications[key]} label={t(labelKey)} onChange={(value) => setNotification(key, value)} />
          </div>
        ))}
      </section>

      <section className="settings-card settings-links" aria-label={t('settings.devices')}>
        <button type="button" className="settings-link-row" onClick={onOpenDevices}>
          <span className="section-icon"><Icon name="tablet" size={19} /></span>
          <span className="settings-link-copy"><strong>{t('settings.devices')}</strong><small>{t('settings.devicesValue', { count: state.devices.length })}</small></span>
          <Icon name="chevron-right" size={19} />
        </button>
        <button type="button" className="settings-link-row" onClick={onOpenHelp}>
          <span className="section-icon"><Icon name="help" size={19} /></span>
          <span className="settings-link-copy"><strong>{t('settings.help')}</strong><small>{t('settings.helpValue')}</small></span>
          <Icon name="chevron-right" size={19} />
        </button>
      </section>

      <section className="settings-card demo-lab" aria-labelledby="settings-demo-lab">
        <h2 id="settings-demo-lab"><span className="section-icon section-icon-warn"><Icon name="activity" size={18} /></span>{t('settings.demoLab')}</h2>
        <p className="section-note">{t('settings.demoLabHint')}</p>
        <div className="setting-block">
          <span className="field-label" id="scenario-label">{t('settings.scenario')}</span>
          <div className="option-grid option-grid-2" role="group" aria-labelledby="scenario-label">
            {scenarios.map((scenario) => (
              <button key={scenario.value} type="button" className={`option-button${preferences.demoScenario === scenario.value ? ' is-active' : ''}`} aria-pressed={preferences.demoScenario === scenario.value} onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: scenario.value })}>
                {t(scenario.key)}
              </button>
            ))}
          </div>
          <p className="field-hint">{t('settings.scenarioHint')}</p>
        </div>
        <div className="setting-row">
          <div><strong>{t('settings.offline')}</strong><p>{t('settings.offlineHint')}</p></div>
          <Toggle checked={preferences.offline} label={t('settings.offline')} onChange={(value) => dispatch({ type: 'SET_OFFLINE', value })} />
        </div>
        <div className="lab-actions">
          <button type="button" className="button button-secondary button-full" onClick={() => setSheet('reset')}><Icon name="refresh" size={18} /> {t('settings.reset')}</button>
          <button type="button" className="button button-ghost button-full" onClick={() => dispatch({ type: 'REPLAY_WELCOME' })}><Icon name="eye" size={18} /> {t('settings.replay')}</button>
          <p className="field-hint centered">{t('settings.replayHint')}</p>
        </div>
      </section>

      <section className="settings-card settings-about" aria-label={t('help.aboutTitle')}>
        <button type="button" className="settings-link-row" onClick={() => setSheet('privacy')}>
          <span className="section-icon"><Icon name="shield" size={19} /></span>
          <span className="settings-link-copy"><strong>{t('settings.privacy')}</strong></span>
          <Icon name="chevron-right" size={19} />
        </button>
        <button type="button" className="settings-link-row" onClick={() => setSheet('licenses')}>
          <span className="section-icon"><Icon name="info" size={19} /></span>
          <span className="settings-link-copy"><strong>{t('settings.licenses')}</strong></span>
          <Icon name="chevron-right" size={19} />
        </button>
        <div className="about-meta">
          <span>{t('settings.versionLabel')} <strong>{APP_VERSION}</strong></span>
          <span className="demo-pill">{t('app.demo')}</span>
        </div>
        <p className="about-build">{t('settings.demoBuild')}</p>
      </section>

      {sheet === 'reset' && (
        <Sheet
          title={t('settings.resetTitle')}
          tone="danger"
          onClose={() => setSheet(null)}
          footer={(
            <>
              <button type="button" className="button button-secondary" onClick={() => setSheet(null)}>{t('common.cancel')}</button>
              <button type="button" className="button button-danger" onClick={() => { dispatch({ type: 'RESET_DEMO', now: Date.now() }); notify(t('settings.resetToast')); setSheet(null); }}>{t('settings.resetConfirm')}</button>
            </>
          )}
        >
          <p className="sheet-copy">{t('settings.resetBody')}</p>
        </Sheet>
      )}
      {sheet === 'privacy' && (
        <Sheet title={t('settings.privacyTitle')} onClose={() => setSheet(null)}>
          <p className="sheet-copy">{t('settings.privacyBody')}</p>
        </Sheet>
      )}
      {sheet === 'licenses' && (
        <Sheet title={t('settings.licensesTitle')} onClose={() => setSheet(null)}>
          <p className="sheet-copy">{t('settings.licensesBody')}</p>
        </Sheet>
      )}
    </div>
  );
}
