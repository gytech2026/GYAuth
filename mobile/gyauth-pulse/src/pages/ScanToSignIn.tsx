import { useState } from 'react';
import { getDemoService } from '../catalog';
import { Icon, ServiceBadge } from '../components/Icons';
import { formatDateTime } from '../formatters';
import { useNow } from '../hooks';
import type { TranslationKey } from '../i18n';
import { SCAN_SAMPLES, type ScanDemoSample, type ScanSampleKind } from '../scanDemo';
import { useDemo } from '../state/DemoContext';

type Stage = 'explain' | 'denied' | 'settings' | 'scanner' | 'confirm' | 'result';
type Result = { kind: 'approved' | 'denied' | 'expired' | 'invalid' | 'processed'; status?: 'approved' | 'denied' };

const sampleLabelKeys: Record<ScanSampleKind, TranslationKey> = {
  valid: 'scan.sampleValid', expired: 'scan.sampleExpired', invalid: 'scan.sampleInvalid', processed: 'scan.sampleProcessed',
};

interface ScanToSignInProps {
  onClose: () => void;
  onOpenActivity: () => void;
}

/**
 * Scan to Sign In demo — deliberately separate from adding a TOTP account.
 * Uses only bundled fictional QR samples; never opens the real camera and never
 * contacts GYAuth. Approval is always an explicit user decision on a confirm screen.
 */
export function ScanToSignIn({ onClose, onOpenActivity }: ScanToSignInProps) {
  const { state, dispatch, t, locale } = useDemo();
  const now = useNow(1000);
  const [stage, setStage] = useState<Stage>('explain');
  const [sample, setSample] = useState<ScanDemoSample | null>(null);
  const [requestedAt, setRequestedAt] = useState<number>(0);
  const [result, setResult] = useState<Result | null>(null);
  const priorScan = state.activity.find((event) => event.requestId === 'scan-demo-request');

  const chooseSample = (candidate: ScanDemoSample) => {
    if (candidate.kind === 'invalid') { setResult({ kind: 'invalid' }); setStage('result'); return; }
    if (candidate.kind === 'expired') { setResult({ kind: 'expired' }); setStage('result'); return; }
    if (candidate.kind === 'processed') { setResult({ kind: 'processed', status: candidate.processedStatus ?? 'approved' }); setStage('result'); return; }
    if (priorScan) { setResult({ kind: 'processed', status: priorScan.status === 'denied' ? 'denied' : 'approved' }); setStage('result'); return; }
    setSample(candidate);
    setRequestedAt(Date.now() - candidate.requestedAgoMs);
    setStage('confirm');
  };

  const decide = (decision: 'approved' | 'denied') => {
    dispatch({ type: 'SCAN_DECISION', decision, now: Date.now() });
    setResult({ kind: decision });
    setStage('result');
  };

  const scanAgain = () => { setResult(null); setSample(null); setStage('scanner'); };

  const resultCopy = (() => {
    if (!result) return null;
    switch (result.kind) {
      case 'approved': return { icon: 'check-circle' as const, tone: 'approved', title: t('scan.approvedTitle'), body: t('scan.approvedBody') };
      case 'denied': return { icon: 'x-circle' as const, tone: 'denied', title: t('scan.rejectedTitle'), body: t('scan.rejectedBody') };
      case 'expired': return { icon: 'hourglass' as const, tone: 'expired', title: t('scan.expiredTitle'), body: t('scan.expiredBody') };
      case 'invalid': return { icon: 'alert' as const, tone: 'denied', title: t('scan.invalidTitle'), body: t('scan.invalidBody') };
      case 'processed': return { icon: 'shield' as const, tone: 'expired', title: t('scan.processedTitle'), body: t('scan.processedBody', { status: t(result.status === 'denied' ? 'requests.denied' : 'requests.approved') }) };
    }
  })();

  return (
    <div className="page-stack scan-signin-page">
      <div className="scan-topline">
        <button type="button" className="back-button" onClick={() => {
          if (stage === 'confirm') setStage('scanner');
          else if (stage === 'scanner') setStage('explain');
          else if (stage === 'settings') setStage('denied');
          else if (stage === 'denied') setStage('explain');
          else if (stage === 'result') onClose();
          else onClose();
        }}>
          <Icon name="chevron-left" size={19} /> {stage === 'result' ? t('scan.done') : t('common.back')}
        </button>
        <button type="button" className="icon-button" onClick={onClose} aria-label={t('scan.close')}><Icon name="close" size={20} /></button>
      </div>

      {stage === 'explain' && (
        <section className="permission-card" aria-labelledby="scan-permission-title">
          <span className="permission-icon"><Icon name="camera" size={34} /></span>
          <p className="eyebrow">{t('scan.cta')}</p>
          <h1 id="scan-permission-title">{t('scan.permissionTitle')}</h1>
          <p>{t('scan.permissionBody')}</p>
          <div className="permission-actions">
            <button type="button" className="button button-primary button-large button-full" onClick={() => setStage('scanner')}>{t('scan.allow')}</button>
            <button type="button" className="button button-secondary button-full" onClick={() => setStage('denied')}>{t('scan.deny')}</button>
            <button type="button" className="text-button centered" onClick={onClose}>{t('scan.notNow')}</button>
          </div>
        </section>
      )}

      {stage === 'denied' && (
        <section className="permission-card" aria-labelledby="scan-denied-title">
          <span className="permission-icon is-error"><Icon name="camera" size={34} /></span>
          <p className="eyebrow">{t('scan.cta')}</p>
          <h1 id="scan-denied-title">{t('scan.deniedTitle')}</h1>
          <p>{t('scan.deniedBody')}</p>
          <div className="permission-actions">
            <button type="button" className="button button-primary button-large button-full" onClick={() => setStage('settings')}><Icon name="settings" size={18} /> {t('scan.openSettings')}</button>
            <button type="button" className="button button-secondary button-full" onClick={() => setStage('explain')}>{t('common.back')}</button>
          </div>
        </section>
      )}

      {stage === 'settings' && (
        <section className="permission-card" aria-labelledby="scan-settings-title">
          <span className="permission-icon"><Icon name="settings" size={34} /></span>
          <p className="eyebrow">{t('app.demo')} · {t('scan.openSettings')}</p>
          <h1 id="scan-settings-title">{t('scan.settingsTitle')}</h1>
          <p>{t('scan.settingsBody')}</p>
          <div className="fake-setting-row">
            <span><strong>GYAuth Pulse</strong><small>{t('scan.permissionTitle')}</small></span>
            <span className="fake-setting-toggle" aria-hidden="true"><span /></span>
          </div>
          <div className="permission-actions">
            <button type="button" className="button button-primary button-large button-full" onClick={() => setStage('scanner')}><Icon name="camera" size={18} /> {t('scan.settingsAllow')}</button>
            <button type="button" className="button button-secondary button-full" onClick={() => setStage('denied')}>{t('common.back')}</button>
          </div>
        </section>
      )}

      {stage === 'scanner' && (
        <>
          <header className="page-heading page-heading-plain">
            <div><p className="eyebrow">{t('app.demo')} · {t('scan.cta')}</p><h1>{t('scan.scannerTitle')}</h1><p>{t('scan.scannerBody')}</p></div>
          </header>
          <div className="scan-stage signin-scan-stage">
            <div className="scan-frame signin-scan-frame" aria-label={t('scan.viewfinder')}>
              <span className="scan-corner scan-corner-tl" /><span className="scan-corner scan-corner-tr" />
              <span className="scan-corner scan-corner-bl" /><span className="scan-corner scan-corner-br" />
              <span className="scan-line" aria-hidden="true" />
              <div className="scan-sample"><span className="permission-icon signin-scan-icon"><Icon name="camera" size={31} /></span><strong>{t('scan.cta')}</strong><span>{t('scan.viewfinder')}</span></div>
            </div>
          </div>
          <h2 className="signin-sample-title">{t('scan.samplesTitle')}</h2>
          <div className="signin-sample-list">
            {SCAN_SAMPLES.map((item) => {
              const service = getDemoService(item.serviceId);
              const label = t(sampleLabelKeys[item.kind]);
              return (
                <button type="button" key={item.id} className={`signin-sample signin-sample-${item.kind}`} onClick={() => chooseSample(item)} aria-label={t('scan.scanSampleAria', { label })}>
                  <ServiceBadge service={service} size="sm" />
                  <span className="signin-sample-copy"><strong>{label}</strong><small>{item.kind === 'invalid' ? t('service.orbit') : t(service.nameKey as TranslationKey)} · {item.kind === 'invalid' ? '—' : item.accountLabel}</small></span>
                  <Icon name={item.kind === 'valid' ? 'camera' : item.kind === 'expired' ? 'hourglass' : item.kind === 'invalid' ? 'alert' : 'shield'} size={19} />
                </button>
              );
            })}
          </div>
        </>
      )}

      {stage === 'confirm' && sample && (
        <>
          <header className="page-heading page-heading-plain">
            <div>
              <p className="eyebrow">{t('scan.confirmEyebrow')} · {t('app.demo')}</p>
              <h1>{t('scan.confirmTitle')}</h1>
              <p>{t('scan.confirmBody')}</p>
            </div>
          </header>
          <section className="scan-confirm-card" aria-label={t('scan.confirmTitle')}>
            <div className="scan-confirm-hero">
              <ServiceBadge service={getDemoService(sample.serviceId)} size="lg" />
              <div><h2>{t(getDemoService(sample.serviceId).nameKey as TranslationKey)}</h2><p>{sample.accountLabel} · {sample.accountEmail}</p></div>
            </div>
            <p className="scan-request-time"><Icon name="clock" size={15} /> {t('scan.requestedAt')} · {formatDateTime(requestedAt, locale, now)}</p>
            <dl className="detail-list detail-list-compact">
              <div><dt>{t('scan.targetService')}</dt><dd>{t(getDemoService(sample.serviceId).nameKey as TranslationKey)}</dd></div>
              <div><dt>{t('scan.account')}</dt><dd>{sample.accountLabel}<span>{sample.accountEmail}</span></dd></div>
              <div><dt>{t('scan.browser')}</dt><dd>{sample.browser}</dd></div>
              <div><dt>{t('scan.device')}</dt><dd>{sample.device}</dd></div>
              <div><dt>{t('scan.location')}</dt><dd>{sample.location}</dd></div>
            </dl>
          </section>
          <p className="trust-note"><Icon name="shield" size={16} /> {t('scan.onlyApprove')}</p>
          <div className="scan-confirm-actions">
            <button type="button" className="button button-primary button-large" onClick={() => decide('approved')}><Icon name="check-circle" size={19} /> {t('scan.approve')}</button>
            <button type="button" className="button button-secondary button-large button-danger-text" onClick={() => decide('denied')}><Icon name="x-circle" size={19} /> {t('scan.reject')}</button>
          </div>
        </>
      )}

      {stage === 'result' && result && resultCopy && (
        <>
          <header className="page-heading page-heading-plain">
            <div><p className="eyebrow">{t('scan.cta')} · {t('app.demo')}</p><h1>{t('scan.confirmEyebrow')}</h1><p>{t('app.localData')}</p></div>
          </header>
          <section className={`outcome-card outcome-${resultCopy.tone} scan-result-card`} aria-live="polite">
            <span className="outcome-icon"><Icon name={resultCopy.icon} size={26} /></span>
            <div><h2>{resultCopy.title}</h2><p>{resultCopy.body}</p></div>
          </section>
          {result.kind === 'approved' || result.kind === 'denied' ? (
            <div className="scan-result-actions">
              <button type="button" className="button button-primary button-large button-full" onClick={onOpenActivity}><Icon name="activity" size={18} /> {t('scan.viewActivity')}</button>
              <button type="button" className="button button-secondary button-large button-full" onClick={onClose}>{t('scan.done')}</button>
            </div>
          ) : (
            <div className="scan-result-actions">
              <button type="button" className="button button-primary button-large button-full" onClick={scanAgain}><Icon name="camera" size={18} /> {t('scan.scanAgain')}</button>
              <button type="button" className="button button-secondary button-large button-full" onClick={onClose}>{t('scan.done')}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
