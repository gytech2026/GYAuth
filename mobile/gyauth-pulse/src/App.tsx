import { useEffect, useState } from 'react';
import { BrandMark } from './components/Brand';
import { Icon, ServiceBadge } from './components/Icons';
import { Sheet } from './components/Sheet';
import { getDemoService } from './catalog';
import { pendingRequestCount, processedRequests } from './demoState';
import { formatRelative } from './formatters';
import type { TranslationKey } from './i18n';
import { ActivityPage } from './pages/Activity';
import { AuthenticatorPage } from './pages/Authenticator';
import { DevicesPage } from './pages/Devices';
import { HelpPage, type HelpSection } from './pages/Help';
import { RequestsPage } from './pages/Requests';
import { SettingsPage } from './pages/Settings';
import { Welcome } from './pages/Welcome';
import { useDemo } from './state/DemoContext';
import type { SignInRequest } from './types';

type MainTab = 'auth' | 'requests' | 'activity' | 'settings';
type Overlay =
  | { name: 'devices'; selectedId: string | null }
  | { name: 'help'; section: HelpSection; returnTo: 'devices' | 'settings' }
  | null;

const tabs: { id: MainTab; key: TranslationKey; icon: 'auth' | 'requests' | 'activity' | 'settings' }[] = [
  { id: 'auth', key: 'nav.auth', icon: 'auth' },
  { id: 'requests', key: 'nav.requests', icon: 'requests' },
  { id: 'activity', key: 'nav.activity', icon: 'activity' },
  { id: 'settings', key: 'nav.settings', icon: 'settings' },
];

export default function App() {
  const { state, dispatch, t, locale } = useDemo();
  const [tab, setTab] = useState<MainTab>('auth');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [welcomeSplash, setWelcomeSplash] = useState(!state.onboarded);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => { window.removeEventListener('online', onOnline); window.removeEventListener('offline', onOffline); };
  }, []);

  useEffect(() => {
    if (!state.onboarded) {
      setWelcomeSplash(true);
      setOverlay(null);
      setTab('auth');
      setSelectedRequestId(null);
      setNotificationsOpen(false);
      const timer = window.setTimeout(() => setWelcomeSplash(false), state.preferences.reduceMotion ? 100 : 1150);
      return () => window.clearTimeout(timer);
    }
    setWelcomeSplash(false);
    return undefined;
  }, [state.onboarded, state.preferences.reduceMotion]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('.app-main')?.scrollTo(0, 0);
  }, [tab, overlay?.name, selectedRequestId]);

  if (!state.onboarded) {
    if (welcomeSplash) {
      return (
        <div className="splash-screen" role="status" aria-live="polite" aria-label={`${t('app.name')} · ${t('app.demo')}`}>
          <div className="splash-glow" aria-hidden="true" />
          <div className="splash-orb" aria-hidden="true">
            <span className="splash-ring splash-ring-one" />
            <span className="splash-ring splash-ring-two" />
            <BrandMark size={112} />
          </div>
          <p className="splash-name">{t('app.name')}</p>
          <p className="splash-tagline">{t('app.description')}</p>
          <span className="demo-pill demo-pill-strong splash-demo">{t('app.demo')} · {t('settings.demoBuild')}</span>
        </div>
      );
    }
    if (overlay?.name === 'help') {
      return (
        <div className="welcome-help-shell">
          <HelpPage section={overlay.section} onSectionChange={(section) => setOverlay({ name: 'help', section, returnTo: 'settings' })} onBack={() => setOverlay(null)} backLabel={t('help.backToWelcome')} />
        </div>
      );
    }
    return (
      <Welcome
        onStart={() => { dispatch({ type: 'START_DEMO' }); setTab('auth'); }}
        onOpenGuide={(section) => setOverlay({ name: 'help', section, returnTo: 'settings' })}
      />
    );
  }

  const pendingCount = pendingRequestCount(state);
  const offline = state.preferences.offline || !online;
  const activeTab = overlay?.name === 'devices' || overlay?.name === 'help' ? 'settings' : tab;
  const goTab = (next: MainTab) => {
    setOverlay(null);
    setNotificationsOpen(false);
    setSelectedRequestId(null);
    setTab(next);
  };
  const openRequestFromNotification = (request: SignInRequest) => {
    setNotificationsOpen(false);
    setOverlay(null);
    setTab('requests');
    setSelectedRequestId(request.id);
  };

  return (
    <div className="pulse-viewport">
      <div className="pulse-app-shell">
        <header className="app-topbar">
          <div className="app-brand" aria-label={`${t('app.name')} — ${t('app.demo')}`}>
            <BrandMark size={35} />
            <span className="app-brand-words"><strong>GYAuth <em>Pulse</em></strong></span>
            <span className="demo-pill">{t('app.demo')}</span>
          </div>
          <button
            type="button"
            className="icon-button notification-button"
            aria-label={`${t('app.notificationsAria')}${pendingCount > 0 ? ` · ${t('app.notificationsCount', { count: pendingCount })}` : ''}`}
            onClick={() => setNotificationsOpen(true)}
          >
            <Icon name="bell" size={21} />
            {pendingCount > 0 && <span className="notification-badge" aria-hidden="true">{pendingCount}</span>}
          </button>
        </header>

        {offline && (
          <div className="offline-banner" role="status">
            <Icon name="wifi-off" size={17} /> <span>{t('app.offlineBanner')}</span>
          </div>
        )}

        <main id="pulse-main" className="app-main" tabIndex={-1}>
          {overlay?.name === 'help' ? (
            <HelpPage
              section={overlay.section}
              onSectionChange={(section) => setOverlay({ name: 'help', section, returnTo: overlay.returnTo })}
              onBack={() => setOverlay(overlay.returnTo === 'devices' ? { name: 'devices', selectedId: null } : null)}
              backLabel={t('help.backToApp')}
            />
          ) : overlay?.name === 'devices' ? (
            <DevicesPage
              selectedId={overlay.selectedId}
              onSelect={(id) => setOverlay({ name: 'devices', selectedId: id })}
              onBack={() => { if (overlay.selectedId) setOverlay({ name: 'devices', selectedId: null }); else setOverlay(null); }}
              onOpenHelp={(section) => setOverlay({ name: 'help', section, returnTo: 'devices' })}
            />
          ) : tab === 'auth' ? (
            <AuthenticatorPage onOpenActivity={() => goTab('activity')} />
          ) : tab === 'requests' ? (
            <RequestsPage selectedId={selectedRequestId} onSelect={setSelectedRequestId} />
          ) : tab === 'activity' ? (
            <ActivityPage />
          ) : (
            <SettingsPage
              onOpenDevices={() => setOverlay({ name: 'devices', selectedId: null })}
              onOpenHelp={() => setOverlay({ name: 'help', section: 'setup', returnTo: 'settings' })}
            />
          )}
        </main>

        <nav className="bottom-nav" aria-label={t('nav.label')}>
          {tabs.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`bottom-nav-item${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => goTab(item.id)}
              >
                <span className="bottom-nav-icon">
                  <Icon name={item.icon} size={23} />
                  {item.id === 'requests' && pendingCount > 0 && <span className="nav-badge" aria-hidden="true">{pendingCount}</span>}
                </span>
                <span>{t(item.key)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {notificationsOpen && (
        <NotificationsSheet
          onClose={() => setNotificationsOpen(false)}
          onOpenRequest={openRequestFromNotification}
        />
      )}
    </div>
  );
}

function NotificationsSheet({ onClose, onOpenRequest }: { onClose: () => void; onOpenRequest: (request: SignInRequest) => void }) {
  const { state, t, locale } = useDemo();
  const now = Date.now();
  const pending = state.requests.filter((request) => request.status === 'pending').sort((a, b) => a.createdAt - b.createdAt);
  const recent = processedRequests(state).slice(0, 2);
  const items = [...pending, ...recent];
  return (
    <Sheet title={t('notifications.title')} subtitle={t('notifications.subtitle')} onClose={onClose}>
      {items.length === 0 ? (
        <div className="empty-state compact-empty"><span className="empty-icon"><Icon name="bell" size={30} /></span><h2>{t('notifications.empty')}</h2></div>
      ) : (
        <div className="notification-list">
          {items.map((request) => {
            const service = getDemoService(request.serviceId);
            const app = t(service.nameKey as TranslationKey);
            const pendingItem = request.status === 'pending';
            const titleKey: TranslationKey = pendingItem ? 'notifications.pendingTitle' : request.status === 'approved' ? 'notifications.approvedTitle' : 'notifications.expiredTitle';
            const body = pendingItem
              ? t('notifications.pendingBody', { app, account: request.accountLabel })
              : request.status === 'approved'
                ? t('notifications.approvedBody', { app, account: request.accountLabel })
                : t('notifications.expiredBody', { app, account: request.accountLabel });
            return (
              <button type="button" className={`notification-card${pendingItem ? ' is-pending' : ''}`} key={request.id} onClick={() => onOpenRequest(request)}>
                <span className="notification-icon"><ServiceBadge service={service} size="sm" /></span>
                <span className="notification-copy"><strong>{t(titleKey)}</strong><span>{body}</span><small>{formatRelative(request.createdAt, locale, now)}</small></span>
                {pendingItem && <span className="unread-dot" aria-hidden="true" />}
                <Icon name="chevron-right" size={18} />
              </button>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}
