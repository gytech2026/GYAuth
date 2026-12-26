import type { DemoAction, DemoPreferences, DemoState } from './types';

/** New storage namespace for the formal preview. Never hydrate old demo fixtures. */
export const DEMO_STORAGE_KEY = 'gyauth-authentication-app-preview-v1';
export const DEMO_VERSION = 1 as const;

export const DEFAULT_PREFERENCES: DemoPreferences = {
  theme: 'system',
  language: 'en',
  reduceMotion: false,
  textSize: 'normal',
  notifications: { requests: false, results: false, security: false },
  demoScenario: 'normal',
  offline: false,
};

/**
 * A clean product shell: no seeded accounts, requests, devices or activity.
 * Only real, reviewed services may populate those collections in the future.
 */
export function createInitialState(_now: number = Date.now(), onboarded = false): DemoState {
  return {
    version: DEMO_VERSION,
    onboarded,
    accounts: [],
    requests: [],
    activity: [],
    devices: [],
    preferences: { ...DEFAULT_PREFERENCES, notifications: { ...DEFAULT_PREFERENCES.notifications } },
  };
}

export function saveDemoState(state: DemoState, storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(DEMO_STORAGE_KEY, JSON.stringify({ version: DEMO_VERSION, preferences: state.preferences }));
  } catch {
    // Preferences remain in memory when storage is unavailable or full.
  }
}

export function loadDemoState(storage: Storage | undefined = globalThis.localStorage, now: number = Date.now()): DemoState {
  const empty = createInitialState(now);
  try {
    const raw = storage?.getItem(DEMO_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as { version?: number; preferences?: Partial<DemoPreferences> };
    if (parsed.version !== DEMO_VERSION || typeof parsed.preferences !== 'object' || parsed.preferences === null) return empty;
    return {
      ...empty,
      preferences: {
        ...empty.preferences,
        ...parsed.preferences,
        notifications: { ...empty.preferences.notifications, ...(parsed.preferences.notifications ?? {}) },
      },
    };
  } catch {
    return empty;
  }
}

/** Only local interface preferences are mutable in this preview. No auth actions exist. */
export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, preferences: { ...state.preferences, theme: action.theme } };
    case 'SET_LANGUAGE':
      return { ...state, preferences: { ...state.preferences, language: action.language } };
    case 'SET_TEXT_SIZE':
      return { ...state, preferences: { ...state.preferences, textSize: action.textSize } };
    case 'SET_REDUCE_MOTION':
      return { ...state, preferences: { ...state.preferences, reduceMotion: action.value } };
    default:
      return state;
  }
}
