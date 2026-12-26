import { useState } from 'react';
import { Icon } from '../components/Icons';
import { Sheet } from '../components/Sheet';
import { formatRelative, formatShortDate } from '../formatters';
import { useNow } from '../hooks';
import { useDemo } from '../state/DemoContext';
import type { DemoDevice, DeviceKind } from '../types';

const deviceIcons: Record<DeviceKind, 'phone' | 'tablet' | 'laptop'> = { phone: 'phone', tablet: 'tablet', laptop: 'laptop' };
type DeviceSheet = { type: 'rename'; deviceId: string } | { type: 'remove'; deviceId: string } | null;

interface DevicesPageProps {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onBack: () => void;
  onOpenHelp: (section: 'switch' | 'lost') => void;
}

export function DevicesPage({ selectedId, onSelect, onBack, onOpenHelp }: DevicesPageProps) {
  const { state, dispatch, t, notify, locale } = useDemo();
  const now = useNow(30000);
  const [sheet, setSheet] = useState<DeviceSheet>(null);
  const selected = selectedId ? state.devices.find((device) => device.id === selectedId) : undefined;
  const sheetDevice = sheet ? state.devices.find((device) => device.id === sheet.deviceId) : undefined;

  if (selectedId) {
    if (!selected) {
      return (
        <div className="page-stack">
          <button type="button" className="back-button" onClick={() => onSelect(null)}><Icon name="chevron-left" size={19} /> {t('common.back')}</button>
          <section className="empty-state"><span className="empty-icon"><Icon name="tablet" size={32} /></span><h2>{t('devices.removeTitle')}</h2></section>
        </div>
      );
    }
    return (
      <div className="page-stack device-detail">
        <button type="button" className="back-button" onClick={() => onSelect(null)}><Icon name="chevron-left" size={19} /> {t('common.back')}</button>
        <header className="page-heading page-heading-plain"><div><p className="eyebrow">{t('devices.detailTitle')}</p><h1>{selected.name}</h1><p>{selected.platform}</p></div></header>
        <section className="device-hero">
          <span className="device-hero-icon"><Icon name={deviceIcons[selected.kind]} size={46} strokeWidth={1.5} /></span>
          <div><h2>{selected.name}</h2><p>{selected.platform}</p></div>
          {selected.isCurrent && <span className="current-pill"><span className="online-dot" aria-hidden="true" /> {t('devices.current')}</span>}
        </section>
        {selected.isCurrent && <p className="demo-note"><Icon name="info" size={16} /> {t('devices.currentNote')}</p>}
        <section className="info-card">
          <dl className="detail-list detail-list-compact">
            <div><dt>{t('devices.platform')}</dt><dd>{selected.platform}</dd></div>
            <div><dt>{t('devices.lastActiveLabel')}</dt><dd>{formatRelative(selected.lastActiveAt, locale, now)} · {formatShortDate(selected.lastActiveAt, locale, now)}</dd></div>
            <div><dt>{t('devices.addedLabel')}</dt><dd>{formatShortDate(selected.addedAt, locale, now)}</dd></div>
            <div><dt>{t('devices.deviceId')}</dt><dd><code>{selected.id.replace('dev-', 'DEMO-').toUpperCase()}</code></dd></div>
          </dl>
        </section>
        <div className="device-actions">
          <button type="button" className="button button-secondary button-large" onClick={() => setSheet({ type: 'rename', deviceId: selected.id })}>
            <Icon name="edit" size={18} /> {t('devices.rename')}
          </button>
          <button
            type="button"
            className="button button-secondary button-large button-danger-text"
            onClick={() => setSheet({ type: 'remove', deviceId: selected.id })}
            disabled={selected.isCurrent}
            aria-describedby={selected.isCurrent ? 'current-device-remove-note' : undefined}
          >
            <Icon name="trash" size={18} /> {t('devices.remove')}
          </button>
        </div>
        {selected.isCurrent && <p id="current-device-remove-note" className="small-note centered">{t('devices.currentCannotRemove')}</p>}
        {sheet?.type === 'rename' && sheetDevice && (
          <RenameDeviceSheet
            key={sheetDevice.id}
            device={sheetDevice}
            onClose={() => setSheet(null)}
            onSave={(name) => { dispatch({ type: 'RENAME_DEVICE', id: sheetDevice.id, name }); notify(t('devices.renamedToast')); setSheet(null); }}
          />
        )}
        {sheet?.type === 'remove' && sheetDevice && (
          <Sheet
            title={t('devices.removeTitle')}
            tone="danger"
            onClose={() => setSheet(null)}
            footer={(
              <>
                <button type="button" className="button button-secondary" onClick={() => setSheet(null)}>{t('common.cancel')}</button>
                <button type="button" className="button button-danger" onClick={() => { dispatch({ type: 'REMOVE_DEVICE', id: sheetDevice.id }); notify(t('devices.removedToast')); setSheet(null); onSelect(null); }}>{t('devices.removeConfirm')}</button>
              </>
            )}
          >
            <p className="sheet-copy">{t('devices.removeBody', { name: sheetDevice.name })}</p>
          </Sheet>
        )}
      </div>
    );
  }

  return (
    <div className="page-stack devices-page">
      <button type="button" className="back-button" onClick={onBack}><Icon name="chevron-left" size={19} /> {t('common.back')}</button>
      <header className="page-heading page-heading-plain">
        <div><p className="eyebrow"><span className="pulse-dot" aria-hidden="true" /> {t('app.localData')}</p><h1>{t('devices.title')}</h1><p>{t('devices.subtitle')}</p></div>
      </header>
      <div className="device-list">
        {state.devices.map((device) => (
          <button type="button" className="device-row" key={device.id} onClick={() => onSelect(device.id)} aria-label={`${device.name} · ${t('common.viewDetails')}`}>
            <span className="device-icon"><Icon name={deviceIcons[device.kind]} size={25} /></span>
            <span className="device-main">
              <strong>{device.name}</strong>
              <span>{device.platform} · {t('devices.lastActive', { time: formatRelative(device.lastActiveAt, locale, now) })}</span>
            </span>
            {device.isCurrent ? <span className="current-pill"><span className="online-dot" aria-hidden="true" /> {t('devices.current')}</span> : <Icon name="chevron-right" size={19} />}
          </button>
        ))}
      </div>
      <section className="device-help" aria-labelledby="device-help-title">
        <h2 id="device-help-title">{t('devices.helpTitle')}</h2>
        <p>{t('devices.helpBody')}</p>
        <div className="device-help-grid">
          <button type="button" className="help-tile" onClick={() => onOpenHelp('switch')}>
            <span className="help-tile-icon"><Icon name="phone" size={24} /></span>
            <span><strong>{t('devices.newPhoneTitle')}</strong><small>{t('devices.newPhoneBody')}</small></span>
          </button>
          <button type="button" className="help-tile" onClick={() => onOpenHelp('lost')}>
            <span className="help-tile-icon"><Icon name="shield" size={24} /></span>
            <span><strong>{t('devices.lostTitle')}</strong><small>{t('devices.lostBody')}</small></span>
          </button>
        </div>
      </section>
    </div>
  );
}

function RenameDeviceSheet({ device, onClose, onSave }: { device: DemoDevice; onClose: () => void; onSave: (name: string) => void }) {
  const { t } = useDemo();
  const [name, setName] = useState(device.name);
  const [error, setError] = useState('');
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 40) { setError(t('devices.renameError')); return; }
    onSave(trimmed);
  };
  return (
    <Sheet title={t('devices.renameTitle')} onClose={onClose}>
      <form className="sheet-form" onSubmit={submit}>
        <div className="form-field">
          <label htmlFor="rename-device-input" className="field-label">{t('devices.renameLabel')}</label>
          <input
            id="rename-device-input"
            className={`text-input${error ? ' has-error' : ''}`}
            value={name}
            onChange={(event) => { setName(event.target.value); setError(''); }}
            maxLength={40}
            data-autofocus
            aria-describedby="rename-device-hint"
            aria-invalid={Boolean(error)}
          />
          <p id="rename-device-hint" className="field-hint">{t('devices.renameHint')}</p>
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
