import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { demoReducer, loadDemoState, saveDemoState } from '../demoState';
import { createTranslator, type TranslationKey } from '../i18n';
import type { DemoAction, DemoState, Language } from '../types';

type Translator = (key: TranslationKey, values?: Record<string, string | number>) => string;

interface DemoContextValue {
  state: DemoState;
  dispatch: React.Dispatch<DemoAction>;
  t: Translator;
  language: Language;
  locale: string;
  notify: (message: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export const LOCALES: Record<Language, string> = {
  en: 'en-MY',
  'zh-CN': 'zh-CN',
  ms: 'ms-MY',
};

export function DemoProvider({ children, storage }: { children: ReactNode; storage?: Storage }) {
  const [state, dispatch] = useReducer(demoReducer, storage, (initialStorage) => loadDemoState(initialStorage ?? globalThis.localStorage));
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    saveDemoState(state, storage ?? globalThis.localStorage);
  }, [state, storage]);

  // Keep overdue demo requests honest while the demo stays open.
  useEffect(() => {
    const timer = window.setInterval(() => dispatch({ type: 'TICK', now: Date.now() }), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const preferences = state.preferences;
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      root.dataset.theme = preferences.theme === 'system' ? (media.matches ? 'dark' : 'light') : preferences.theme;
    };
    applyTheme();
    if (preferences.theme !== 'system') return undefined;
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [preferences.theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = preferences.language === 'zh-CN' ? 'zh-CN' : preferences.language === 'ms' ? 'ms' : 'en';
    root.dataset.reduceMotion = preferences.reduceMotion ? 'true' : 'false';
    root.dataset.textSize = preferences.textSize;
    document.title = `${createTranslator(preferences.language)('app.name')} — ${createTranslator(preferences.language)('app.demo')}`;
  }, [preferences.language, preferences.reduceMotion, preferences.textSize]);

  const t = useMemo(() => createTranslator(preferences.language), [preferences.language]);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
  }, []);

  const value = useMemo<DemoContextValue>(() => ({
    state, dispatch, t, language: preferences.language, locale: LOCALES[preferences.language], notify,
  }), [state, t, preferences.language, notify]);

  return (
    <DemoContext.Provider value={value}>
      {children}
      <div className={`pulse-toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite" aria-atomic="true">
        {toast}
      </div>
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoContextValue {
  const context = useContext(DemoContext);
  if (!context) throw new Error('useDemo must be used inside DemoProvider');
  return context;
}
