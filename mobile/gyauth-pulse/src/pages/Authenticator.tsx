import { useEffect, useMemo, useRef, useState } from 'react';
import { getDemoService, hasDemoAccountForService } from '../catalog';
import { Icon, ServiceBadge } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { demoCodeFor, groupCode, periodSeconds, secondsLeft } from '../demoCode';
import { useNow } from '../hooks';
import type { TranslationKey } from '../i18n';
import { useDemo } from '../state/DemoContext';
import type { DemoAccount } from '../types';
import { AddAccountSheet } from './AddAccountSheet';
import { ScanToSignIn } from './ScanToSignIn';

type SortMode = 'favorites' | 'name' | 'recent';
type AuthSheet =
  | { type: 'add' }
  | { type: 'menu'; accountId: string }
  | { type: 'rename'; accountId: string }
  | { type: 'delete'; accountId: string }
  | null;

async function writeClipboard(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to the legacy copy path; the demo never blocks on permissions.
  }
  try {
    const input = document.createElement('textarea');
    input.value = value;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    return ok;
  } catch {
    return false;
  }
}

function CircularCountdown({ seconds, total }: { seconds: number; total: number }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, seconds / total));
  const urgent = seconds <= 5;
  return (
    <div className={`countdown-ring${urgent ? ' is-urgent' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 44 44" width="46" height="46">
        <circle className="countdown-track" cx="22" cy="22" r={radius} fill="none" strokeWidth="3" />
        <circle
          className="countdown-value"
          cx="22" cy="22" r={radius} fill="none" strokeWidth="3" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span>{seconds}</span>
    </div>
  );
}

export function AuthenticatorPage({ onOpenActivity }: { onOpenActivity: () => void }) {
  const { state, dispatch, t, notify, locale } = useDemo();
  const now = useNow(1000);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('favorites');
  const [sheet, setSheet] = useState<AuthSheet>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
  }, []);

  const visibleAccounts = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase(locale);
    const filtered = state.accounts.filter((account) => {
      if (!needle) return true;
      const service = getDemoService(account.serviceId);
      return [t(service.nameKey as TranslationKey), account.label, account.email].some((text) => text.toLocaleLowerCase(locale).includes(needle));
    });
    return [...filtered].sort((a, b) => {
      if (sort === 'name') {
        return t(getDemoService(a.serviceId).nameKey as TranslationKey).localeCompare(t(getDemoService(b.serviceId).nameKey as TranslationKey), locale);
      }
      if (sort === 'recent') return b.lastUsedAt - a.lastUsedAt;
      if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
      return t(getDemoService(a.serviceId).nameKey as TranslationKey).localeCompare(t(getDemoService(b.serviceId).nameKey as TranslationKey), locale);
    });
  }, [state.accounts, query, sort, t, locale]);

  const activeMenuAccount = sheet && 'accountId' in sheet ? state.accounts.find((account) => account.id === sheet.accountId) : undefined;

  const handleCopy = async (account: DemoAccount) => {
    const code = demoCodeFor(account.id, now);
    const service = getDemoService(account.serviceId);
    const ok = await writeClipboard(code);
    if (!ok) {
      notify(`${t('auth.demoCodeLabel')}: ${groupCode(code)}`);
      return;
    }
    setCopiedId(account.id);
    dispatch({ type: 'MARK_USED', id: account.id, now });
    notify(t('auth.copiedToast', { service: t(service.nameKey as TranslationKey) }));
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedId(null), 1800);
  };

  const totalPeriod = periodSeconds();
  const seconds = secondsLeft(now);
  const hasAccounts = state.accounts.length > 0;
  const clearedQuery = () => setQuery('');
  if (scanOpen) return <ScanToSignIn onClose={() => setScanOpen(false)} onOpenActivity={onOpenActivity} />;

  return (
    <div className="page-stack authenticator-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow"><span className="pulse-dot" aria-hidden="true" /> {t('app.localData')}</p>
          <h1>{t('auth.title')}</h1>
          <p>{t('auth.subtitle')}</p>
        </div>
        <button type="button" className="button button-primary button-compact" onClick={() => setSheet({ type: 'add' })}>
          <Icon name="plus" size={18} /> <span>{t('auth.add')}</span>
        </button>
      </header>

      <button type="button" className="scan-signin-cta" onClick={() => setScanOpen(true)}>
        <span className="scan-signin-cta-icon"><Icon name="camera" size={23} /></span>
        <span className="scan-signin-cta-copy"><strong>{t('scan.cta')}</strong><small>{t('scan.ctaSub')}</small></span>
        <Icon name="chevron-right" size={19} />
      </button>

      {hasAccounts && (
        <div className="auth-controls">
          <label className="search-box" htmlFor="auth-search">
            <Icon name="search" size={19} />
            <span className="sr-only">{t('auth.searchLabel')}</span>
            <input
              id="auth-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('auth.searchPlaceholder')}
              autoComplete="off"
            />
            {query && (
              <button type="button" className="search-clear" onClick={clearedQuery} aria-label={t('common.close')}>
                <Icon name="close" size={16} />
              </button>
            )}
          </label>
          <div className="auth-controls-row">
            <span className="count-label">{t('auth.count', { count: visibleAccounts.length })}</span>
            <label className="sort-control" htmlFor="auth-sort">
              <span className="sr-only">{t('auth.sortLabel')}</span>
              <select id="auth-sort" className="select-input select-compact" value={sort} onChange={(event) => setSort(event.target.value as SortMode)} aria-label={t('auth.sortLabel')}>
                <option value="favorites">{t('auth.sortFavorites')}</option>
                <option value="name">{t('auth.sortName')}</option>
                <option value="recent">{t('auth.sortRecent')}</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {!hasAccounts ? (
        <section className="empty-state" aria-labelledby="auth-empty-title">
          <span className="empty-icon"><Icon name="auth" size={34} /></span>
          <h2 id="auth-empty-title">{t('auth.emptyTitle')}</h2>
          <p>{t('auth.emptyBody')}</p>
          <button type="button" className="button button-primary" onClick={() => setSheet({ type: 'add' })}>
            <Icon name="plus" size={18} /> {t('auth.emptyCta')}
          </button>
        </section>
      ) : visibleAccounts.length === 0 ? (
        <section className="empty-state" aria-labelledby="auth-no-results-title">
          <span className="empty-icon"><Icon name="search" size={32} /></span>
          <h2 id="auth-no-results-title">{t('auth.noResultsTitle')}</h2>
          <p>{t('auth.noResultsBody')}</p>
          <button type="button" className="button button-secondary" onClick={clearedQuery}>{t('auth.clearSearch')}</button>
        </section>
      ) : (
        <div className="account-list">
          {visibleAccounts.map((account) => {
            const service = getDemoService(account.serviceId);
            const serviceName = t(service.nameKey as TranslationKey);
            const code = demoCodeFor(account.id, now);
            const copied = copiedId === account.id;
            return (
              <article className={`account-card${account.favorite ? ' is-favorite' : ''}`} key={account.id} aria-labelledby={`account-name-${account.id}`}>
                <div className="account-card-head">
                  <ServiceBadge service={service} size="md" />
                  <div className="account-title">
                    <h2 id={`account-name-${account.id}`}>{serviceName}</h2>
                    <p><span>{account.label}</span><span className="dot-sep" aria-hidden="true">·</span><span className="account-email">{account.email}</span></p>
                  </div>
                  <div className="account-tools">
                    <button
                      type="button"
                      className={`icon-button star-button${account.favorite ? ' is-active' : ''}`}
                      onClick={() => dispatch({ type: 'TOGGLE_FAVORITE', id: account.id })}
                      aria-pressed={account.favorite}
                      aria-label={t(account.favorite ? 'auth.favoriteRemove' : 'auth.favoriteAdd', { service: serviceName })}
                    >
                      <Icon name="star" size={20} />
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setSheet({ type: 'menu', accountId: account.id })}
                      aria-label={t('auth.more', { service: serviceName })}
                    >
                      <Icon name="more" size={20} />
                    </button>
                  </div>
                </div>
                <div className="otp-row">
                  <div className="otp-main">
                    <span className="otp-label">{t('auth.demoCodeLabel')}</span>
                    <span className="otp-code" aria-label={`${t('auth.demoCodeLabel')} ${code.split('').join(' ')}`}>{groupCode(code)}</span>
                  </div>
                  <div className="otp-side">
                    <button
                      type="button"
                      className={`button button-copy${copied ? ' is-copied' : ''}`}
                      onClick={() => void handleCopy(account)}
                      aria-label={t('auth.copyAria', { service: serviceName })}
                    >
                      <Icon name={copied ? 'check' : 'copy'} size={16} /> {t(copied ? 'auth.copied' : 'auth.copy')}
                    </button>
                    <CircularCountdown seconds={seconds} total={totalPeriod} />
                  </div>
                </div>
                <div className="account-card-foot">
                  <span><Icon name="info" size={14} /> {t('auth.sampleNote')}</span>
                  <span className="refresh-label"><Icon name="clock" size={14} /> {t('auth.refreshes', { seconds })}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {sheet?.type === 'add' && <AddAccountSheet onClose={() => setSheet(null)} />}

      {sheet?.type === 'menu' && activeMenuAccount && (
        <Sheet title={t('auth.more', { service: t(getDemoService(activeMenuAccount.serviceId).nameKey as TranslationKey) })} onClose={() => setSheet(null)}>
          <div className="menu-account-summary">
            <ServiceBadge service={getDemoService(activeMenuAccount.serviceId)} size="md" />
            <div><strong>{t(getDemoService(activeMenuAccount.serviceId).nameKey as TranslationKey)}</strong><span>{activeMenuAccount.label} · {activeMenuAccount.email}</span></div>
          </div>
          <div className="sheet-menu">
            <button type="button" className="menu-row" onClick={() => setSheet({ type: 'rename', accountId: activeMenuAccount.id })}>
              <span className="menu-row-icon"><Icon name="edit" size={19} /></span>
              <span>{t('auth.rename')}</span><Icon name="chevron-right" size={17} />
            </button>
            <button type="button" className="menu-row menu-row-danger" onClick={() => setSheet({ type: 'delete', accountId: activeMenuAccount.id })}>
              <span className="menu-row-icon"><Icon name="trash" size={19} /></span>
              <span>{t('auth.delete')}</span><Icon name="chevron-right" size={17} />
            </button>
          </div>
        </Sheet>
      )}

      {sheet?.type === 'rename' && activeMenuAccount && (
        <RenameAccountSheet
          key={activeMenuAccount.id}
          account={activeMenuAccount}
          onClose={() => setSheet(null)}
          onSave={(label) => {
            dispatch({ type: 'RENAME_ACCOUNT', id: activeMenuAccount.id, label });
            notify(t('auth.renamedToast'));
            setSheet(null);
          }}
        />
      )}

      {sheet?.type === 'delete' && activeMenuAccount && (
        <Sheet
          title={t('auth.deleteTitle')}
          onClose={() => setSheet(null)}
          tone="danger"
          footer={(
            <>
              <button type="button" className="button button-secondary" onClick={() => setSheet(null)}>{t('common.cancel')}</button>
              <button
                type="button"
                className="button button-danger"
                onClick={() => {
                  dispatch({ type: 'DELETE_ACCOUNT', id: activeMenuAccount.id });
                  notify(t('auth.deletedToast'));
                  setSheet(null);
                }}
              >{t('auth.deleteConfirm')}</button>
            </>
          )}
        >
          <p className="sheet-copy">{t('auth.deleteBody', { label: activeMenuAccount.label })}</p>
        </Sheet>
      )}
    </div>
  );
}

function RenameAccountSheet({ account, onClose, onSave }: { account: DemoAccount; onClose: () => void; onSave: (label: string) => void }) {
  const { t } = useDemo();
  const [name, setName] = useState(account.label);
  const [error, setError] = useState('');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 36) {
      setError(t('auth.renameError'));
      return;
    }
    onSave(trimmed);
  };
  return (
    <Sheet title={t('auth.renameTitle')} onClose={onClose}>
      <form onSubmit={submit} className="sheet-form">
        <div className="form-field">
          <label htmlFor="rename-account-input" className="field-label">{t('auth.renameLabel')}</label>
          <input
            id="rename-account-input"
            className={`text-input${error ? ' has-error' : ''}`}
            value={name}
            onChange={(event) => { setName(event.target.value); setError(''); }}
            maxLength={36}
            data-autofocus
            aria-describedby="rename-account-hint"
            aria-invalid={Boolean(error)}
          />
          <p id="rename-account-hint" className="field-hint">{t('auth.renameHint')}</p>
          {error && <p className="inline-error" role="alert">{error}</p>}
        </div>
        <div className="sheet-actions">
          <button type="button" className="button button-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" className="button button-primary">{t('common.save')}</button>
        </div>
      </form>
    </Sheet>
  );
}
