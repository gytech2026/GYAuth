import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useDemo } from '../state/DemoContext';
import { Icon } from './Icons';

interface SheetProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  wide?: boolean;
  tone?: 'default' | 'danger';
}

/**
 * Accessible bottom-sheet dialog used for every modal flow in the demo.
 * Focus moves inside on open, Escape closes, and focus returns to the trigger.
 */
export function Sheet({ title, subtitle, children, onClose, footer, wide = false, tone = 'default' }: SheetProps) {
  const { t } = useDemo();
  const titleId = useId();
  const subtitleId = useId();
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const first = sheetRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? closeRef.current;
    first?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !sheetRef.current) return;
      const focusable = [...sheetRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((element) => element.getAttribute('aria-hidden') !== 'true');
      if (focusable.length === 0) return;
      const firstFocusable = focusable[0];
      const lastFocusable = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault();
        lastFocusable.focus();
      } else if (!event.shiftKey && document.activeElement === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus();
    };
  }, []);

  return (
    <div className={`pulse-sheet-root${wide ? ' is-wide' : ''}${tone === 'danger' ? ' is-danger' : ''}`}>
      <button type="button" className="pulse-backdrop" aria-label={t('common.close')} onClick={onClose} tabIndex={-1} />
      <section
        ref={sheetRef}
        className="pulse-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
      >
        <div className="pulse-sheet-grabber" aria-hidden="true" />
        <header className="pulse-sheet-head">
          <div>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p id={subtitleId}>{subtitle}</p>}
          </div>
          <button ref={closeRef} type="button" className="icon-button" onClick={onClose} aria-label={t('common.close')}>
            <Icon name="close" size={20} />
          </button>
        </header>
        <div className="pulse-sheet-body">{children}</div>
        {footer && <footer className="pulse-sheet-footer">{footer}</footer>}
      </section>
    </div>
  );
}
