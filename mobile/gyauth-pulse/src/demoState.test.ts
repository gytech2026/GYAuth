import { describe, expect, it } from 'vitest';
import { createInitialState, DEFAULT_PREFERENCES, DEMO_STORAGE_KEY, demoReducer, loadDemoState, saveDemoState } from './demoState';
import { formalText } from './formalText';
import type { Language } from './types';

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
  clear() { this.data.clear(); }
  key() { return null; }
  get length() { return this.data.size; }
}

describe('Formal preview state', () => {
  it('starts with no fictional accounts, requests, devices or activity', () => {
    const state = createInitialState(1000);
    expect(state.accounts).toEqual([]);
    expect(state.requests).toEqual([]);
    expect(state.activity).toEqual([]);
    expect(state.devices).toEqual([]);
    expect(state.preferences).toEqual(DEFAULT_PREFERENCES);
    expect(DEMO_STORAGE_KEY).toBe('gyauth-authentication-app-preview-v1');
  });

  it('does not hydrate legacy demo state or accept injected auth records', () => {
    const storage = new MemoryStorage();
    storage.setItem(DEMO_STORAGE_KEY, JSON.stringify({
      version: 1,
      accounts: [{ id: 'fake' }], requests: [{ id: 'fake' }], devices: [{ id: 'fake' }], activity: [{ id: 'fake' }],
      preferences: { theme: 'dark', language: 'ms' },
    }));
    const state = loadDemoState(storage as unknown as Storage, 1000);
    expect(state.accounts).toEqual([]);
    expect(state.requests).toEqual([]);
    expect(state.devices).toEqual([]);
    expect(state.activity).toEqual([]);
    expect(state.preferences.theme).toBe('dark');
    expect(state.preferences.language).toBe('ms');
    // Notification defaults stay false; preferences cannot enable simulated push.
    expect(state.preferences.notifications).toEqual({ requests: false, results: false, security: false });
  });

  it('ignores corrupt storage and old demo storage keys', () => {
    const storage = new MemoryStorage();
    storage.setItem('gyauth-pulse-demo-state-v1', JSON.stringify({ version: 1, accounts: [{ id: 'old-seed' }] }));
    expect(loadDemoState(storage as unknown as Storage).accounts).toEqual([]);
    storage.setItem(DEMO_STORAGE_KEY, '{bad json');
    expect(loadDemoState(storage as unknown as Storage).accounts).toEqual([]);
  });

  it('allows only local interface preference actions', () => {
    let state = createInitialState(1000);
    state = demoReducer(state, { type: 'SET_THEME', theme: 'dark' });
    state = demoReducer(state, { type: 'SET_LANGUAGE', language: 'zh-CN' });
    state = demoReducer(state, { type: 'SET_TEXT_SIZE', textSize: 'large' });
    state = demoReducer(state, { type: 'SET_REDUCE_MOTION', value: true });
    expect(state.preferences).toMatchObject({ theme: 'dark', language: 'zh-CN', textSize: 'large', reduceMotion: true });
    const authAction = { type: 'APPROVE_REQUEST', id: 'req-1', now: 1 } as never;
    expect(demoReducer(state, authAction)).toEqual(state);
    expect(state.activity).toEqual([]);
  });

  it('round-trips only preferences, never authentication records', () => {
    const storage = new MemoryStorage();
    let state = createInitialState(1000);
    state = demoReducer(state, { type: 'SET_LANGUAGE', language: 'ms' });
    state = demoReducer(state, { type: 'SET_THEME', theme: 'light' });
    saveDemoState(state, storage as unknown as Storage);
    const stored = JSON.parse(storage.getItem(DEMO_STORAGE_KEY) as string);
    expect(Object.keys(stored).sort()).toEqual(['preferences', 'version']);
    expect(loadDemoState(storage as unknown as Storage).preferences.language).toBe('ms');
  });

  it('provides complete formal interface copy in all three languages', () => {
    const enKeys = Object.keys(formalText.en).sort();
    expect(Object.keys(formalText['zh-CN']).sort()).toEqual(enKeys);
    expect(Object.keys(formalText.ms).sort()).toEqual(enKeys);
    for (const language of ['en', 'zh-CN', 'ms'] as Language[]) {
      const values = Object.values(formalText[language]);
      expect(values.every((value) => typeof value === 'string' && value.length > 0)).toBe(true);
    }
    expect(formalText['zh-CN'].requestsBody).not.toBe(formalText.en.requestsBody);
    expect(formalText.ms.statusBody).not.toBe(formalText.en.statusBody);
    expect(formalText.en.bannerBody).toMatch(/unavailable/i);
    expect(formalText.en.addUnavailable).toMatch(/unavailable/i);
  });
});
