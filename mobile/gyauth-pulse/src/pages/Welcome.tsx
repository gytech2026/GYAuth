import { BrandLockup, BrandMark } from '../components/Brand';
import { Icon } from '../components/Icons';
import { LanguageSelect } from '../components/LanguageSelect';
import { useDemo } from '../state/DemoContext';

interface WelcomeProps {
  onStart: () => void;
  onOpenGuide: (section: 'setup' | 'other') => void;
}

export function Welcome({ onStart, onOpenGuide }: WelcomeProps) {
  const { t } = useDemo();
  return (
    <div className="welcome-screen">
      <header className="welcome-top">
        <BrandLockup />
        <span className="demo-pill demo-pill-strong">{t('app.demo')}</span>
      </header>
      <main className="welcome-main">
        <section className="welcome-hero" aria-labelledby="welcome-title">
          <div className="pulse-orb" aria-hidden="true">
            <span className="pulse-orb-ring pulse-orb-ring-one" />
            <span className="pulse-orb-ring pulse-orb-ring-two" />
            <BrandMark size={108} />
          </div>
          <p className="eyebrow"><Icon name="shield" size={15} /> {t('welcome.eyebrow')}</p>
          <h1 id="welcome-title">{t('welcome.title')}</h1>
          <p className="welcome-lead">{t('welcome.subtitle')}</p>
          <div className="welcome-badges">
            <span className="official-badge"><Icon name="check-circle" size={15} /> {t('welcome.official')}</span>
            <span className="demo-badge-soft">{t('app.demo')} · {t('app.localData')}</span>
          </div>
        </section>

        <section className="welcome-demo-card" aria-labelledby="welcome-demo-title">
          <div className="welcome-demo-head">
            <span className="mini-mark"><BrandMark size={26} /></span>
            <div>
              <h2 id="welcome-demo-title">{t('welcome.demoTitle')}</h2>
              <p>{t('welcome.demoBody')}</p>
            </div>
          </div>
          <ul className="welcome-features">
            <li>
              <span className="feature-icon"><Icon name="shield" size={21} /></span>
              <div><strong>{t('welcome.featureApproveTitle')}</strong><span>{t('welcome.featureApproveBody')}</span></div>
            </li>
            <li>
              <span className="feature-icon"><Icon name="clock" size={21} /></span>
              <div><strong>{t('welcome.featureCodesTitle')}</strong><span>{t('welcome.featureCodesBody')}</span></div>
            </li>
            <li>
              <span className="feature-icon"><Icon name="activity" size={21} /></span>
              <div><strong>{t('welcome.featureReviewTitle')}</strong><span>{t('welcome.featureReviewBody')}</span></div>
            </li>
          </ul>
          <div className="welcome-actions">
            <button type="button" className="button button-primary button-large" onClick={onStart}>
              {t('welcome.start')} <Icon name="chevron-right" size={19} />
            </button>
            <button type="button" className="button button-secondary button-large" onClick={() => onOpenGuide('setup')}>
              <Icon name="help" size={19} /> {t('welcome.guide')}
            </button>
          </div>
          <div className="welcome-language">
            <LanguageSelect label={t('welcome.language')} />
          </div>
        </section>

        <section className="welcome-compare" aria-labelledby="welcome-compare-title">
          <div className="compare-icon"><Icon name="info" size={22} /></div>
          <div>
            <h2 id="welcome-compare-title">{t('welcome.thirdPartyTitle')}</h2>
            <p>{t('welcome.thirdPartyBody')}</p>
            <button type="button" className="text-button" onClick={() => onOpenGuide('other')}>
              {t('welcome.thirdPartyCta')} <Icon name="chevron-right" size={16} />
            </button>
          </div>
        </section>

        <p className="welcome-footnote">{t('welcome.footer')}</p>
      </main>
    </div>
  );
}
