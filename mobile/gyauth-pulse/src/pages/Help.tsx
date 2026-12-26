import { APP_VERSION, OFFICIAL_WEBSITE } from '../components/Brand';
import { Icon } from '../components/Icons';
import type { TranslationKey } from '../i18n';
import { useDemo } from '../state/DemoContext';

export type HelpSection = 'setup' | 'other' | 'switch' | 'lost' | 'verify' | 'about';

const topics: { id: HelpSection; key: TranslationKey; icon: 'help' | 'globe' | 'phone' | 'shield' | 'info' | 'eye' }[] = [
  { id: 'setup', key: 'help.navSetup', icon: 'help' },
  { id: 'other', key: 'help.navOther', icon: 'globe' },
  { id: 'switch', key: 'help.navSwitch', icon: 'phone' },
  { id: 'lost', key: 'help.navLost', icon: 'shield' },
  { id: 'verify', key: 'help.navVerify', icon: 'eye' },
  { id: 'about', key: 'help.navAbout', icon: 'info' },
];

interface HelpProps {
  section: HelpSection;
  onSectionChange: (section: HelpSection) => void;
  onBack: () => void;
  backLabel: string;
}

export function HelpPage({ section, onSectionChange, onBack, backLabel }: HelpProps) {
  const { t } = useDemo();
  return (
    <div className="help-screen">
      <button type="button" className="back-button help-back" onClick={onBack}><Icon name="chevron-left" size={19} /> {backLabel}</button>
      <header className="page-heading page-heading-plain">
        <div>
          <p className="eyebrow"><span className="pulse-dot" aria-hidden="true" /> {t('app.demo')} · {t('app.localData')}</p>
          <h1>{t('help.title')}</h1>
          <p>{t('help.subtitle')}</p>
        </div>
      </header>
      <p className="demo-notice"><Icon name="info" size={17} /> {t('help.demoNotice')}</p>
      <nav className="help-tabs" aria-label={t('help.navLabel')}>
        {topics.map((topic) => (
          <button key={topic.id} type="button" className={`help-tab${section === topic.id ? ' is-active' : ''}`} aria-current={section === topic.id ? 'page' : undefined} onClick={() => onSectionChange(topic.id)}>
            <Icon name={topic.icon} size={17} /> {t(topic.key)}
          </button>
        ))}
      </nav>

      <div className="help-content">
        {section === 'setup' && <SetupSection />}
        {section === 'other' && <OtherSection />}
        {section === 'switch' && (
          <section className="help-card">
            <span className="help-card-icon"><Icon name="phone" size={25} /></span>
            <h2>{t('help.switchTitle')}</h2>
            <p>{t('help.switchBody')}</p>
            <div className="help-tip"><Icon name="info" size={17} /> {t('help.switchTip')}</div>
          </section>
        )}
        {section === 'lost' && (
          <section className="help-card">
            <span className="help-card-icon"><Icon name="shield" size={25} /></span>
            <h2>{t('help.lostTitle')}</h2>
            <p>{t('help.lostBody')}</p>
            <div className="help-tip"><Icon name="info" size={17} /> {t('help.lostTip')}</div>
          </section>
        )}
        {section === 'verify' && (
          <section className="help-card">
            <span className="help-card-icon"><Icon name="eye" size={25} /></span>
            <h2>{t('help.verifyTitle')}</h2>
            <p>{t('help.verifyBody')}</p>
          </section>
        )}
        {section === 'about' && <AboutSection />}
      </div>
      <button type="button" className="button button-secondary button-full help-bottom-back" onClick={onBack}><Icon name="chevron-left" size={18} /> {backLabel}</button>
    </div>
  );
}

function SetupSection() {
  const { t } = useDemo();
  const steps: { title: TranslationKey; body: TranslationKey; icon: 'shield' | 'auth' | 'camera' | 'check-circle' | 'lock' }[] = [
    { title: 'help.step1Title', body: 'help.step1Body', icon: 'shield' },
    { title: 'help.step2Title', body: 'help.step2Body', icon: 'auth' },
    { title: 'help.step3Title', body: 'help.step3Body', icon: 'camera' },
    { title: 'help.step4Title', body: 'help.step4Body', icon: 'check-circle' },
    { title: 'help.step5Title', body: 'help.step5Body', icon: 'lock' },
  ];
  return (
    <section className="help-card" aria-labelledby="setup-guide-title">
      <span className="help-card-icon"><Icon name="auth" size={25} /></span>
      <h2 id="setup-guide-title">{t('help.setupTitle')}</h2>
      <p>{t('help.setupIntro')}</p>
      <ol className="guide-steps">
        {steps.map((step, index) => (
          <li key={step.title}>
            <span className="guide-number">{index + 1}</span>
            <span className="guide-icon"><Icon name={step.icon} size={21} /></span>
            <div><h3>{t(step.title)}</h3><p>{t(step.body)}</p></div>
          </li>
        ))}
      </ol>
      <div className="help-tip"><Icon name="info" size={17} /> {t('help.demoNotice')}</div>
    </section>
  );
}

function OtherSection() {
  const { t } = useDemo();
  return (
    <section className="help-card" aria-labelledby="other-apps-title">
      <span className="help-card-icon"><Icon name="globe" size={25} /></span>
      <h2 id="other-apps-title">{t('help.otherTitle')}</h2>
      <p>{t('help.otherBody')}</p>
      <div className="other-app-list">
        <article className="other-app-card">
          <span className="other-app-badge other-app-badge-google" aria-hidden="true">G</span>
          <div><h3>{t('help.otherGoogle')}</h3><p>{t('help.otherGoogleBody')}</p></div>
          <span className="neutral-pill">{t('common.demoOnly')}</span>
        </article>
        <article className="other-app-card">
          <span className="other-app-badge other-app-badge-microsoft" aria-hidden="true"><span /><span /><span /><span /></span>
          <div><h3>{t('help.otherMicrosoft')}</h3><p>{t('help.otherMicrosoftBody')}</p></div>
          <span className="neutral-pill">{t('common.demoOnly')}</span>
        </article>
        <article className="other-app-card">
          <span className="other-app-badge other-app-badge-generic" aria-hidden="true"><Icon name="auth" size={22} /></span>
          <div><h3>{t('help.otherGeneric')}</h3><p>{t('help.otherGenericBody')}</p></div>
          <span className="neutral-pill">{t('common.demoOnly')}</span>
        </article>
      </div>
      <div className="help-tip"><Icon name="info" size={17} /> {t('help.otherNote')}</div>
    </section>
  );
}

function AboutSection() {
  const { t } = useDemo();
  return (
    <section className="help-card" aria-labelledby="about-app-title">
      <span className="help-card-icon"><Icon name="info" size={25} /></span>
      <h2 id="about-app-title">{t('help.aboutTitle')}</h2>
      <p>{t('help.aboutBody')}</p>
      <div className="availability-card">
        <span className="availability-icon"><Icon name="hourglass" size={22} /></span>
        <div><h3>{t('help.downloadTitle')}</h3><p>{t('help.downloadBody')}</p></div>
        <span className="coming-soon-pill">{t('help.comingSoon')}</span>
      </div>
      <dl className="detail-list detail-list-compact about-list">
        <div><dt>{t('help.officialWebsite')}</dt><dd><a className="inline-link" href={OFFICIAL_WEBSITE} target="_blank" rel="noopener noreferrer">{OFFICIAL_WEBSITE.replace('https://', '')} <Icon name="external" size={14} /></a></dd></div>
        <div><dt>{t('help.supportChannel')}</dt><dd>{t('help.supportValue')}</dd></div>
        <div><dt>{t('help.version')}</dt><dd>{APP_VERSION}</dd></div>
        <div><dt>{t('help.demoLabel')}</dt><dd>{t('help.demoValue')}</dd></div>
      </dl>
      <p className="small-note">{t('help.linkNote')}</p>
    </section>
  );
}
