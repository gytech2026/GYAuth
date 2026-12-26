import { useId } from 'react';
import { LANGUAGE_NAMES } from '../i18n';
import { useDemo } from '../state/DemoContext';
import type { Language } from '../types';

export function LanguageSelect({ label }: { label: string }) {
  const { state, dispatch, t } = useDemo();
  const id = useId();
  return (
    <label className="language-select" htmlFor={id}>
      <span className="field-label">{label}</span>
      <select
        id={id}
        className="select-input"
        value={state.preferences.language}
        onChange={(event) => dispatch({ type: 'SET_LANGUAGE', language: event.target.value as Language })}
        aria-label={label}
      >
        {(Object.keys(LANGUAGE_NAMES) as Language[]).map((language) => (
          <option key={language} value={language}>{LANGUAGE_NAMES[language]}</option>
        ))}
      </select>
      <span className="sr-only">{t('settings.languageHint')}</span>
    </label>
  );
}
