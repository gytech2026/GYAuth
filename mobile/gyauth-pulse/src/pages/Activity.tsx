import { useMemo, useState } from 'react';
import { getDemoService } from '../catalog';
import { Icon, ServiceBadge } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { StatusBadge } from '../components/StatusBadge';
import { dayGroupFor, formatDateTime, formatShortDate, localDayKey, type DayGroup } from '../formatters';
import { useNow } from '../hooks';
import type { TranslationKey } from '../i18n';
import { useDemo } from '../state/DemoContext';
import type { ActivityEvent, ActivityStatus, DenyReason } from '../types';

type Filter = 'all' | ActivityStatus;
const filters: Filter[] = ['all', 'approved', 'denied', 'expired'];
const filterKeys: Record<Filter, TranslationKey> = {
  all: 'activity.all', approved: 'activity.approved', denied: 'activity.denied', expired: 'activity.expired',
};
const denyReasonKeys: Record<DenyReason, TranslationKey> = {
  not_me: 'requests.reasonNotMe', unrecognized_device: 'requests.reasonUnrecognizedDevice', something_wrong: 'requests.reasonSomethingWrong',
};

export function ActivityPage() {
  const { state, dispatch, t, locale } = useDemo();
  const now = useNow(30000);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const scenario = state.preferences.demoScenario;
  const selected = selectedId ? state.activity.find((event) => event.id === selectedId) : undefined;

  const grouped = useMemo(() => {
    const filtered = state.activity
      .filter((event) => filter === 'all' || event.status === filter)
      .sort((a, b) => b.occurredAt - a.occurredAt);
    const groups: { key: string; group: DayGroup; label: string; events: ActivityEvent[] }[] = [];
    for (const event of filtered) {
      const key = localDayKey(event.occurredAt);
      let bucket = groups.find((item) => item.key === key);
      if (!bucket) {
        const group = dayGroupFor(event.occurredAt, now);
        const label = group === 'today' ? t('activity.today') : group === 'yesterday' ? t('activity.yesterday') : formatShortDate(event.occurredAt, locale, now);
        bucket = { key, group, label, events: [] };
        groups.push(bucket);
      }
      bucket.events.push(event);
    }
    return groups;
  }, [state.activity, filter, now, t, locale]);
  const count = state.activity.filter((event) => filter === 'all' || event.status === filter).length;

  return (
    <div className="page-stack activity-page">
      <header className="page-heading page-heading-plain">
        <div>
          <p className="eyebrow"><span className="pulse-dot" aria-hidden="true" /> {t('app.localData')}</p>
          <h1>{t('activity.title')}</h1>
          <p>{t('activity.subtitle')}</p>
        </div>
      </header>

      <div className="filter-scroll" role="group" aria-label={t('activity.filterLabel')}>
        {filters.map((option) => (
          <button
            key={option}
            type="button"
            className={`filter-chip${filter === option ? ' is-active' : ''}`}
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          >
            {t(filterKeys[option])}
          </button>
        ))}
      </div>

      {scenario === 'loading' ? (
        <ActivityLoading />
      ) : scenario === 'error' ? (
        <section className="empty-state" aria-labelledby="activity-error-title">
          <span className="empty-icon is-error"><Icon name="alert" size={32} /></span>
          <h2 id="activity-error-title">{t('activity.loadErrorTitle')}</h2>
          <p>{t('activity.loadErrorBody')}</p>
          <button type="button" className="button button-primary" onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: 'normal' })}>{t('common.retry')}</button>
        </section>
      ) : scenario === 'empty' ? (
        <section className="empty-state" aria-label={t('activity.emptyTitle')}>
          <span className="empty-icon"><Icon name="activity" size={34} /></span>
          <h2>{t('activity.emptyTitle')}</h2>
          <p>{t('activity.emptyBody')}</p>
          <button type="button" className="button button-primary" onClick={() => dispatch({ type: 'SET_SCENARIO', scenario: 'normal' })}>{t('common.restoreNormal')}</button>
        </section>
      ) : state.activity.length === 0 || count === 0 ? (
        <section className="empty-state" aria-label={filter === 'all' ? t('activity.emptyTitle') : t('activity.filterEmptyTitle')}>
          <span className="empty-icon"><Icon name={filter === 'all' ? 'activity' : 'search'} size={34} /></span>
          <h2>{t(filter === 'all' ? 'activity.emptyTitle' : 'activity.filterEmptyTitle')}</h2>
          <p>{t(filter === 'all' ? 'activity.emptyBody' : 'activity.filterEmptyBody')}</p>
          {filter !== 'all' && <button type="button" className="button button-secondary" onClick={() => setFilter('all')}>{t('activity.clearFilter')}</button>}
        </section>
      ) : (
        <div className="activity-groups">
          {grouped.map((group) => (
            <section key={group.key} aria-labelledby={`activity-day-${group.key}`}>
              <h2 id={`activity-day-${group.key}`} className="date-heading">{group.label}</h2>
              <div className="activity-list">
                {group.events.map((event) => {
                  const service = getDemoService(event.serviceId);
                  const name = t(service.nameKey as TranslationKey);
                  return (
                    <button type="button" className={`activity-row activity-row-${event.status}`} key={event.id} onClick={() => setSelectedId(event.id)} aria-label={`${name} · ${event.accountLabel} · ${t('common.viewDetails')}`}>
                      <span className="activity-icon"><Icon name={event.status === 'approved' ? 'check-circle' : event.status === 'denied' ? 'x-circle' : 'hourglass'} size={21} /></span>
                      <span className="activity-main">
                        <strong>{name}</strong>
                        <span>{event.accountLabel} · {event.device}</span>
                      </span>
                      <span className="activity-side">
                        <StatusBadge status={event.status} short />
                        <small>{formatDateTime(event.occurredAt, locale, now)}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {selected && (
        <Sheet title={t('activity.detailTitle')} onClose={() => setSelectedId(null)}>
          <div className="activity-detail-hero">
            <ServiceBadge service={getDemoService(selected.serviceId)} size="lg" />
            <div>
              <h3>{t(getDemoService(selected.serviceId).nameKey as TranslationKey)}</h3>
              <p>{selected.accountLabel}</p>
            </div>
            <StatusBadge status={selected.status} />
          </div>
          <p className="demo-note"><Icon name="info" size={16} /> {t('activity.demoNote')}</p>
          <dl className="detail-list detail-list-compact">
            <div><dt>{t('activity.outcome')}</dt><dd>{t(filterKeys[selected.status])}</dd></div>
            <div><dt>{t('activity.application')}</dt><dd>{t(getDemoService(selected.serviceId).nameKey as TranslationKey)}</dd></div>
            <div><dt>{t('activity.account')}</dt><dd>{selected.accountLabel}</dd></div>
            <div><dt>{t('activity.device')}</dt><dd>{selected.device}</dd></div>
            <div><dt>{t('activity.location')}</dt><dd>{selected.location}</dd></div>
            <div><dt>{t('activity.when')}</dt><dd>{formatDateTime(selected.occurredAt, locale, now)}</dd></div>
            {selected.denyReason && <div><dt>{t('activity.reason')}</dt><dd>{t(denyReasonKeys[selected.denyReason])}</dd></div>}
          </dl>
        </Sheet>
      )}
    </div>
  );
}

function ActivityLoading() {
  const { t } = useDemo();
  return (
    <div className="skeleton-list" role="status" aria-live="polite">
      <p className="loading-label"><span className="spinner" aria-hidden="true" /> {t('activity.loading')}</p>
      {[0, 1, 2].map((index) => <div className="skeleton skeleton-row" key={index} aria-hidden="true" />)}
    </div>
  );
}
