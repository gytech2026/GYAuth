import { useEffect, useMemo, useState } from 'react';
import { getDemoService as getService } from '../catalog';
import { OFFICIAL_SECURITY_URL } from '../components/Brand';
import { Icon, ServiceBadge } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime, formatRelative, minutesUntil } from '../formatters';
import { useNow } from '../hooks';
import type { TranslationKey } from '../i18n';
import { processedRequests } from '../demoState';
import { useDemo } from '../state/DemoContext';
import type { DenyReason, SignInRequest } from '../types';

const denyReasonKeys: Record<DenyReason, TranslationKey> = {
  not_me: 'requests.reasonNotMe',
  unrecognized_device: 'requests.reasonUnrecognizedDevice',
  something_wrong: 'requests.reasonSomethingWrong',
};

interface RequestsPageProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function RequestsPage({ selectedId, onSelect }: RequestsPageProps) {
  const { state, dispatch, t, locale } = useDemo();
  const now = useNow(15000);
  const [tab, setTab] = useState<'pending' | 'processed'>('pending');
  const [refreshing, setRefreshing] = useState(false);
  const scenario = state.preferences.demoScenario;
  const selected = selectedId ? state.requests.find((request) => request.id === selectedId) : undefined;

  useEffect(() => {
    if (selectedId && state.requests.find((request) => request.id === selectedId)) {
      setTab(state.requests.find((request) => request.id === selectedId)?.status === 'pending' ? 'pending' : 'processed');
    }
  }, [selectedId, state.requests]);

  if (selectedId) {
    return (
      <RequestDetail
        request={selected}
        onBack={() => {
          if (selected && selected.status !== 'pending') setTab('processed');
          onSelect(null);
        }}
      />
    );
  }

  const pending = state.requests.filter((request) => request.status === 'pending').sort((a, b) => a.createdAt - b.createdAt);
  const processed = processedRequests(state);
  const list = tab === 'pending' ? pending : processed;
  const demoStateActive = scenario === 'loading' || scenario === 'error' || scenario === 'empty';

  const refresh = () => {
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 650);
  };

  return (
    <div className="page-stack requests-page">
      <header className="page-heading page-heading-plain">
        <div>
          <p className="eyebrow"><span className="pulse-dot" aria-hidden="true" /> {t('app.localData')}</p>
          <h1>{t('requests.title')}</h1>
          <p>{t('requests.subtitle')}</p>
        </div>
       <button type="button" className={`icon-button refresh-button${refreshing ? ' is-spinning' : ''}`} onClick={refresh} aria-label={t('requests.refresh')} disabled={refreshing}>
          <Icon name="refresh" size={21} />
        </button>
      </header>

      <div className="segmented-tabs request-tabs" role="tablist" aria-label={t('requests.title')}>
        <button type="button" role="tab" aria-selected={tab === 'pending'} className={tab === 'pending' ? 'is-active' : ''} onClick={() => setTab('pending')}>
          {t('requests.pendingTab')}
          {pending.length > 0 && <span className="tab-count">{pending.length}</span>}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'processed'} className={tab === 'processed' ? 'is-active' : ''} onClick={() => setTab('processed')}>
          {t('requests.processedTab')}
          {processed.length > 0 && <span className="tab-count">{processed.length}</span>}
        </button>
      </div>

      {demoStateActive && (
        <div className="demo-state-note">
          <span><Icon name="info" size={16} /> Demo lab · {scenario === 'loading' ? t('settings.scenarioLoading') : scenario === 'error' ? t('settings.scenarioError') : t('settings.scenarioEmpty')}</span>
          <button type="button" className="text-button" onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: 'normal' })}>{t('common.restoreNormal')}</button>
        </div>
      )}

      {scenario === 'loading' ? (
        <RequestsLoading />
      ) : scenario === 'error' ? (
        <section className="empty-state" aria-labelledby="requests-error-title">
          <span className="empty-icon is-error"><Icon name="alert" size={32} /></span>
          <h2 id="requests-error-title">{t('requests.loadErrorTitle')}</h2>
          <p>{t('requests.loadErrorBody')}</p>
          <button type="button" className="button button-primary" onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: 'normal' })}>{t('common.retry')}</button>
        </section>
      ) : scenario === 'empty' ? (
        <EmptyRequests title={t('requests.emptyTitle')} body={t('requests.emptyBody')} />
      ) : tab === 'pending' ? (
        pending.length === 0 ? (
          <EmptyRequests icon="check-circle" title={t('requests.pendingEmptyTitle')} body={t('requests.pendingEmptyBody')} />
        ) : (
          <div className="request-list">
            {pending.map((request) => (
              <RequestCard key={request.id} request={request} onOpen={() => onSelect(request.id)} now={now} />
            ))}
          </div>
        )
      ) : processed.length === 0 ? (
        <EmptyRequests icon="activity" title={t('requests.processedEmptyTitle')} body={t('requests.processedEmptyBody')} />
      ) : (
        <div className="request-list">
          {processed.map((request) => (
            <RequestCard key={request.id} request={request} onOpen={() => onSelect(request.id)} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}

function EmptyRequests({ title, body, icon = 'requests', onRestore }: { title: string; body: string; icon?: 'requests' | 'check-circle' | 'activity'; onRestore?: () => void }) {
  const { t } = useDemo();
  return (
    <section className="empty-state" aria-label={title}>
      <span className="empty-icon"><Icon name={icon} size={34} /></span>
      <h2>{title}</h2>
      <p>{body}</p>
      {onRestore && <button type="button" className="button button-primary" onClick={onRestore}>{t('common.restoreNormal')}</button>}
    </section>
  );
}

function RequestsLoading() {
  const { t } = useDemo();
  return (
    <div className="skeleton-list" role="status" aria-live="polite">
      <p className="loading-label"><span className="spinner" aria-hidden="true" /> {t('requests.loading')}</p>
      {[0, 1].map((index) => (
        <div className="skeleton-card" key={index} aria-hidden="true">
          <span className="skeleton skeleton-badge" /><div className="skeleton-lines"><span className="skeleton skeleton-wide" /><span className="skeleton skeleton-mid" /><span className="skeleton skeleton-narrow" /></div>
        </div>
      ))}
    </div>
  );
}

function RequestCard({ request, onOpen, now }: { request: SignInRequest; onOpen: () => void; now: number }) {
  const { t, locale } = useDemo();
  const service = getService(request.serviceId);
  const serviceName = t(service.nameKey as TranslationKey);
  const minutes = minutesUntil(request.expiresAt, now);
  return (
    <button type="button" className={`request-card status-edge-${request.status}`} onClick={onOpen} aria-label={`${serviceName} · ${request.accountLabel} · ${t('common.viewDetails')}`}>
      <div className="request-card-top">
        <ServiceBadge service={service} size="md" />
        <div className="request-title">
          <h2>{serviceName}</h2>
          <p>{request.accountLabel} · {request.accountEmail}</p>
        </div>
        <StatusBadge status={request.status} short />
      </div>
      <div className="request-meta">
        <span><Icon name="monitor" size={15} /> {request.device}</span>
        <span><Icon name="globe" size={15} /> {request.location.replace(/\s*\(approximate\)\s*$/i, '')}</span>
      </div>
      <div className="request-card-foot">
        <span>{request.status === 'pending' ? t('requests.expiresIn', { minutes }) : formatRelative(request.resolvedAt ?? request.createdAt, locale, now)}</span>
        <span className="request-open">{t('common.viewDetails')} <Icon name="chevron-right" size={16} /></span>
      </div>
    </button>
  );
}

function RequestDetail({ request, onBack }: { request?: SignInRequest; onBack: () => void }) {
  const { state, dispatch, t, notify, locale } = useDemo();
  const now = useNow(1000);
  const [confirm, setConfirm] = useState<'approve' | 'deny' | null>(null);
  const [denyReason, setDenyReason] = useState<DenyReason>('unrecognized_device');

  if (!request) {
    return (
      <div className="page-stack">
        <button type="button" className="back-button" onClick={onBack}><Icon name="chevron-left" size={19} /> {t('common.back')}</button>
        <EmptyRequests title={t('requests.emptyTitle')} body={t('requests.emptyBody')} />
      </div>
    );
  }
  const service = getService(request.serviceId);
  const serviceName = t(service.nameKey as TranslationKey);
  const pending = request.status === 'pending';
  const remaining = minutesUntil(request.expiresAt, now);

  return (
    <div className="page-stack request-detail">
      <button type="button" className="back-button" onClick={onBack}><Icon name="chevron-left" size={19} /> {t('common.back')}</button>
      <header className="page-heading page-heading-plain">
        <div>
          <p className="eyebrow">{t('requests.detailTitle')}</p>
          <h1>{serviceName}</h1>
          <p>{t('requests.detailSubtitle')}</p>
        </div>
      </header>

      <section className={`request-hero request-hero-${request.status}`} aria-label={t('requests.detailTitle')}>
        <div className="request-hero-top">
          <ServiceBadge service={service} size="lg" />
          <div><h2>{request.accountLabel}</h2><p>{request.accountEmail}</p></div>
          <StatusBadge status={request.status} />
        </div>
        {pending && (
          <div className="number-match">
            <div className="match-copy">
              <span className="match-eyebrow"><Icon name="shield" size={15} /> {t('requests.numberMatch')}</span>
              <p>{t('requests.numberMatchHint')}</p>
            </div>
            <div className="match-number" aria-label={t('requests.matchNumberAria', { number: request.matchNumber })}>{request.matchNumber}</div>
          </div>
        )}
      </section>

      {pending && (
        <div className="request-expiry-chip"><Icon name="clock" size={15} /> {t('requests.expiresIn', { minutes: remaining })}</div>
      )}

      <section className="info-card" aria-labelledby="request-details-heading">
        <h2 id="request-details-heading">{t('requests.requestDetails')}</h2>
        <dl className="detail-list">
          <div><dt>{t('requests.labelApplication')}</dt><dd>{serviceName}</dd></div>
          <div><dt>{t('requests.labelAccount')}</dt><dd>{request.accountLabel}<span>{request.accountEmail}</span></dd></div>
          <div><dt>{t('requests.labelDevice')}</dt><dd>{request.device}</dd></div>
          <div><dt>{t('requests.labelBrowser')}</dt><dd>{request.browser}</dd></div>
          <div><dt>{t('requests.labelLocation')}</dt><dd>{request.location}</dd></div>
          <div><dt>{t('requests.labelRequested')}</dt><dd>{formatDateTime(request.createdAt, locale, now)}</dd></div>
        </dl>
      </section>

      {pending && (
        <>
          <p className="trust-note"><Icon name="info" size={16} /> {t('requests.trustedDevice')}</p>
          <div className="request-actions">
            <button type="button" className="button button-primary button-large" onClick={() => setConfirm('approve')}>{t('requests.approve')}</button>
            <button type="button" className="button button-secondary button-large button-danger-text" onClick={() => setConfirm('deny')}>{t('requests.deny')}</button>
          </div>
          <button type="button" className="text-button expire-demo-button" onClick={() => { dispatch({ type: 'EXPIRE_REQUEST', id: request.id, now: Date.now() }); notify(t('requests.expiredToast')); }}>
            <Icon name="hourglass" size={16} /> {t('requests.simulateExpire')}
          </button>
        </>
      )}

      {request.status === 'approved' && (
        <Outcome title={t('requests.outcomeApprovedTitle')} body={t('requests.outcomeApprovedBody')} tone="approved" icon="check-circle" />
      )}
      {request.status === 'expired' && (
        <Outcome title={t('requests.outcomeExpiredTitle')} body={t('requests.outcomeExpiredBody')} tone="expired" icon="hourglass" />
      )}
      {request.status === 'denied' && (
        <>
          <Outcome title={t('requests.deniedTitle')} body={t('requests.deniedBody')} tone="denied" icon="shield" />
          {request.denyReason && (
            <div className="deny-reason-card"><span>{t('requests.reasonLabel')}</span><strong>{t(denyReasonKeys[request.denyReason])}</strong></div>
          )}
          <a className="button button-secondary button-full external-button" href={OFFICIAL_SECURITY_URL} target="_blank" rel="noopener noreferrer">
            <Icon name="shield" size={18} /> {t('requests.accountSettings')} <Icon name="external" size={16} />
          </a>
          <p className="small-note">{t('requests.accountSettingsNote')}</p>
        </>
      )}

      {confirm === 'approve' && (
        <Sheet
          title={t('requests.approveTitle')}
          onClose={() => setConfirm(null)}
          footer={(
            <>
              <button type="button" className="button button-secondary" onClick={() => setConfirm(null)}>{t('common.cancel')}</button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  dispatch({ type: 'APPROVE_REQUEST', id: request.id, now: Date.now() });
                  notify(t('requests.approveToast'));
                  setConfirm(null);
                }}
              >{t('requests.confirmApprove')}</button>
            </>
          )}
        >
          <p className="sheet-copy">{t('requests.approveBody', { app: serviceName, account: request.accountLabel })}</p>
        </Sheet>
      )}

      {confirm === 'deny' && (
        <Sheet
          title={t('requests.denyTitle')}
          onClose={() => setConfirm(null)}
          footer={(
            <>
              <button type="button" className="button button-secondary" onClick={() => setConfirm(null)}>{t('common.cancel')}</button>
              <button
                type="button"
                className="button button-danger"
                onClick={() => {
                  dispatch({ type: 'DENY_REQUEST', id: request.id, reason: denyReason, now: Date.now() });
                  notify(t('requests.denyToast'));
                  setConfirm(null);
                }}
              >{t('requests.confirmDeny')}</button>
            </>
          )}
        >
          <p className="sheet-copy">{t('requests.denyBody')}</p>
          <fieldset className="reason-fieldset">
            <legend>{t('requests.denyReasonTitle')}</legend>
            {(Object.keys(denyReasonKeys) as DenyReason[]).map((reason) => (
              <label className={`radio-row${denyReason === reason ? ' is-selected' : ''}`} key={reason}>
                <input type="radio" name="deny-reason" value={reason} checked={denyReason === reason} onChange={() => setDenyReason(reason)} />
                <span>{t(denyReasonKeys[reason])}</span>
              </label>
            ))}
          </fieldset>
        </Sheet>
      )}
    </div>
  );
}

function Outcome({ title, body, tone, icon }: { title: string; body: string; tone: 'approved' | 'denied' | 'expired'; icon: 'check-circle' | 'x-circle' | 'hourglass' | 'shield' }) {
  return (
    <section className={`outcome-card outcome-${tone}`} aria-live="polite">
      <span className="outcome-icon"><Icon name={icon} size={25} /></span>
      <div><h2>{title}</h2><p>{body}</p></div>
    </section>
  );
}
