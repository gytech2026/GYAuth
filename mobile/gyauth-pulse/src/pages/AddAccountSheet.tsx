import { useState } from 'react';
import { DEMO_SERVICES, getDemoService, hasDemoAccountForService } from '../catalog';
import { Sheet } from '../components/Sheet';
import { Icon, ServiceBadge } from '../components/Icons';
import type { TranslationKey } from '../i18n';
import { useDemo } from '../state/DemoContext';

export function AddAccountSheet({ onClose }: { onClose: () => void }) {
  const { state, dispatch, t, notify } = useDemo();
  const firstAvailable = DEMO_SERVICES.find((service) => !hasDemoAccountForService(state.accounts, service.id)) ?? DEMO_SERVICES[0];
  const [mode, setMode] = useState<'scan' | 'manual'>('scan');
  const [selectedId, setSelectedId] = useState(firstAvailable.id);
  const selected = getDemoService(selectedId);
  const selectedName = t(selected.nameKey as TranslationKey);
  const selectedExists = hasDemoAccountForService(state.accounts, selectedId);

  const add = (serviceId: string) => {
    const service = getDemoService(serviceId);
    if (hasDemoAccountForService(state.accounts, serviceId)) {
      notify(t('auth.manualExists'));
      return;
    }
    dispatch({ type: 'ADD_ACCOUNT', serviceId, now: Date.now() });
    notify(t('auth.addedToast', { service: t(service.nameKey as TranslationKey) }));
    onClose();
  };

  return (
    <Sheet title={t('auth.addTitle')} subtitle={t('auth.addSubtitle')} onClose={onClose}>
      <div className="segmented-tabs" role="tablist" aria-label={t('auth.addTitle')}>
        <button type="button" role="tab" aria-selected={mode === 'scan'} className={mode === 'scan' ? 'is-active' : ''} onClick={() => setMode('scan')}>
          <Icon name="camera" size={17} /> {t('auth.scanTab')}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'manual'} className={mode === 'manual' ? 'is-active' : ''} onClick={() => setMode('manual')}>
          <Icon name="edit" size={17} /> {t('auth.manualTab')}
        </button>
      </div>

      {mode === 'scan' ? (
        <div className="add-panel" role="tabpanel">
          <div className="scan-stage">
            <div className="scan-frame" aria-label={t('auth.scanHint')}>
              <span className="scan-corner scan-corner-tl" />
              <span className="scan-corner scan-corner-tr" />
              <span className="scan-corner scan-corner-bl" />
              <span className="scan-corner scan-corner-br" />
              <span className="scan-line" aria-hidden="true" />
              <div className="scan-sample">
                <ServiceBadge service={selected} size="lg" />
                <strong>{selectedName}</strong>
                <span>{t('auth.scanReady')}</span>
              </div>
            </div>
            <p className="muted centered"><Icon name="camera" size={15} /> {t('auth.scanDemoNote')}</p>
          </div>
          <div className="sample-list">
            {DEMO_SERVICES.map((service) => {
              const exists = hasDemoAccountForService(state.accounts, service.id);
              return (
                <div className={`sample-option${selectedId === service.id ? ' is-selected' : ''}`} key={service.id}>
                  <button type="button" className="sample-select" onClick={() => setSelectedId(service.id)} aria-pressed={selectedId === service.id}>
                    <ServiceBadge service={service} size="sm" />
                    <span><strong>{t(service.nameKey as TranslationKey)}</strong><small>{service.sampleEmail}</small></span>
                  </button>
                  <button
                    type="button"
                    className="button button-secondary button-small"
                    disabled={exists}
                    onClick={() => add(service.id)}
                    aria-label={t('auth.scanSimulate', { service: t(service.nameKey as TranslationKey) })}
                  >
                    {exists ? t('auth.manualExists') : t('auth.scanSimulate', { service: t(service.nameKey as TranslationKey) })}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="add-panel" role="tabpanel">
          <div className="form-field">
            <label htmlFor="demo-manual-service" className="field-label">{t('auth.manualLabel')}</label>
            <select id="demo-manual-service" className="select-input" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
              {DEMO_SERVICES.map((service) => (
                <option key={service.id} value={service.id}>{t(service.nameKey as TranslationKey)} — {service.sampleEmail}</option>
              ))}
            </select>
          </div>
          <div className="manual-sample-preview">
            <ServiceBadge service={selected} size="lg" />
            <div><strong>{selectedName}</strong><span>{selected.sampleLabel}</span></div>
          </div>
          <div className="form-field">
            <label htmlFor="demo-readonly-key" className="field-label">{t('auth.manualKeyLabel')}</label>
            <input id="demo-readonly-key" className="text-input demo-key-field" value={selected.demoKey} readOnly aria-describedby="demo-key-hint" />
            <p id="demo-key-hint" className="field-hint"><Icon name="info" size={15} /> {t('auth.manualKeyHint')}</p>
          </div>
          {selectedExists && <p className="inline-error" role="status">{t('auth.manualExists')}</p>}
          <button type="button" className="button button-primary button-full" disabled={selectedExists} onClick={() => add(selectedId)}>
            <Icon name="plus" size={18} /> {t('auth.manualAdd')}
          </button>
        </div>
      )}
    </Sheet>
  );
}
