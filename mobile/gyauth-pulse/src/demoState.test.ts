import { describe, expect, it } from 'vitest';
import { DEMO_SERVICES } from './catalog';
import { demoCodeFor, groupCode, secondsLeft } from './demoCode';
import {
  createInitialState, demoReducer, loadDemoState, pendingRequestCount, processedRequests, saveDemoState,
} from './demoState';
import { dictionaries, translate } from './i18n';

const NOW = 1_800_000_000_000;

describe('GYAuth Pulse demo data', () => {
  it('starts on the welcome state with fictional bundled samples only', () => {
    const state = createInitialState(NOW);
    expect(state.onboarded).toBe(false);
    expect(state.accounts).toHaveLength(4);
    expect(state.requests.filter((r) => r.status === 'pending')).toHaveLength(2);
    expect(state.accounts.every((a) => a.email.endsWith('.example'))).toBe(true);
    expect(state.requests.every((r) => r.accountEmail.endsWith('.example'))).toBe(true);
    expect(pendingRequestCount(state)).toBe(2);
    expect(processedRequests(state)).toHaveLength(3);
  });

  it('moves from welcome into the demo and persists local state', () => {
    const memory = new Map<string, string>();
    const storage = { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => { memory.set(key, value); } } as unknown as Storage;
    const started = demoReducer(createInitialState(NOW), { type: 'START_DEMO' });
    saveDemoState(started, storage);
    const loaded = loadDemoState(storage, NOW);
    expect(loaded.onboarded).toBe(true);
    expect(loaded.accounts).toHaveLength(4);
    expect(loadDemoState({ getItem: () => '{broken', setItem: () => undefined } as unknown as Storage, NOW)).toBeDefined();
  });
});

describe('Authenticator demo actions', () => {
  it('accepts only built-in samples and ignores duplicates or unknown keys', () => {
    let state = createInitialState(NOW, true);
    state = demoReducer(state, { type: 'DELETE_ACCOUNT', id: 'acc-lumen' });
    expect(state.accounts.some((a) => a.id === 'acc-lumen')).toBe(false);
    state = demoReducer(state, { type: 'ADD_ACCOUNT', serviceId: 'lumen', now: NOW + 1 });
    expect(state.accounts.some((a) => a.serviceId === 'lumen')).toBe(true);
    const count = state.accounts.length;
    state = demoReducer(state, { type: 'ADD_ACCOUNT', serviceId: 'lumen', now: NOW + 2 });
    state = demoReducer(state, { type: 'ADD_ACCOUNT', serviceId: 'not-a-built-in-sample', now: NOW + 3 });
    expect(state.accounts).toHaveLength(count);
    expect(DEMO_SERVICES.some((s) => s.id === 'not-a-built-in-sample')).toBe(false);
    expect(DEMO_SERVICES.every((s) => s.demoKey.startsWith('DEMO-'))).toBe(true);
  });

  it('supports favorite, rename and delete without affecting other samples', () => {
    let state = createInitialState(NOW, true);
    state = demoReducer(state, { type: 'TOGGLE_FAVORITE', id: 'acc-northstar' });
    expect(state.accounts.find((a) => a.id === 'acc-northstar')?.favorite).toBe(true);
    state = demoReducer(state, { type: 'RENAME_ACCOUNT', id: 'acc-alder', label: '  My   work  ' });
    expect(state.accounts.find((a) => a.id === 'acc-alder')?.label).toBe('My work');
    state = demoReducer(state, { type: 'RENAME_ACCOUNT', id: 'acc-alder', label: '   ' });
    expect(state.accounts.find((a) => a.id === 'acc-alder')?.label).toBe('My work');
    state = demoReducer(state, { type: 'DELETE_ACCOUNT', id: 'acc-orbit' });
    expect(state.accounts.map((a) => a.id)).toEqual(['acc-alder', 'acc-northstar', 'acc-lumen']);
  });

  it('generates deterministic clock-driven six-digit demo codes only', () => {
    expect(demoCodeFor('acc-alder', NOW)).toMatch(/^\d{6}$/);
    expect(demoCodeFor('acc-alder', NOW)).toBe(demoCodeFor('acc-alder', NOW + 1000));
    expect(demoCodeFor('acc-alder', NOW + 30_000)).not.toBe(demoCodeFor('acc-alder', NOW));
    expect(groupCode('123456')).toBe('123 456');
    expect(secondsLeft(NOW)).toBeGreaterThanOrEqual(1);
  });
});

describe('Requests and Activity demo actions', () => {
  it('approves a pending request exactly once and records one activity event', () => {
    let state = createInitialState(NOW, true);
    const before = state.activity.length;
    state = demoReducer(state, { type: 'APPROVE_REQUEST', id: 'req-alder', now: NOW + 100 });
    expect(state.requests.find((r) => r.id === 'req-alder')?.status).toBe('approved');
    expect(state.activity).toHaveLength(before + 1);
    expect(state.activity[0].status).toBe('approved');
    state = demoReducer(state, { type: 'APPROVE_REQUEST', id: 'req-alder', now: NOW + 200 });
    state = demoReducer(state, { type: 'DENY_REQUEST', id: 'req-alder', reason: 'not_me', now: NOW + 300 });
    expect(state.activity).toHaveLength(before + 1);
    expect(state.requests.find((r) => r.id === 'req-alder')?.status).toBe('approved');
    expect(pendingRequestCount(state)).toBe(1);
  });

  it('denies with a reason and can simulate expiry; overdue requests expire on tick', () => {
    let state = createInitialState(NOW, true);
    state = demoReducer(state, { type: 'DENY_REQUEST', id: 'req-alder', reason: 'unrecognized_device', now: NOW + 10 });
    expect(state.requests.find((r) => r.id === 'req-alder')?.status).toBe('denied');
    expect(state.requests.find((r) => r.id === 'req-alder')?.denyReason).toBe('unrecognized_device');
    state = demoReducer(state, { type: 'EXPIRE_REQUEST', id: 'req-northstar', now: NOW + 20 });
    expect(state.requests.find((r) => r.id === 'req-northstar')?.status).toBe('expired');
    let second = createInitialState(NOW, true);
    const before = second.activity.length;
    second = demoReducer(second, { type: 'TICK', now: NOW + 9 * 60_000 });
    expect(second.requests.filter((r) => r.status === 'pending')).toHaveLength(0);
    expect(second.activity).toHaveLength(before + 2);
    second = demoReducer(second, { type: 'TICK', now: NOW + 10 * 60_000 });
    expect(second.activity).toHaveLength(before + 2);
  });
});

describe('Devices and preferences', () => {
  it('records a Scan to Sign In decision once and shares it with Activity', () => {
    let state = createInitialState(NOW, true);
    const before = state.activity.length;
    state = demoReducer(state, { type: 'SCAN_DECISION', decision: 'approved', now: NOW + 100 });
    expect(state.activity).toHaveLength(before + 1);
    expect(state.activity[0]).toMatchObject({ requestId: 'scan-demo-request', status: 'approved', serviceId: 'alder', accountLabel: 'Work account' });
    state = demoReducer(state, { type: 'SCAN_DECISION', decision: 'denied', now: NOW + 200 });
    expect(state.activity).toHaveLength(before + 1);
    expect(state.activity[0].status).toBe('approved');
  });

  it('renames devices, removes only non-current devices, and confirms current device stays', () => {
    let state = createInitialState(NOW, true);
    state = demoReducer(state, { type: 'RENAME_DEVICE', id: 'dev-ipad', name: '  Travel   iPad ' });
    expect(state.devices.find((d) => d.id === 'dev-ipad')?.name).toBe('Travel iPad');
    state = demoReducer(state, { type: 'REMOVE_DEVICE', id: 'dev-ipad' });
    expect(state.devices.some((d) => d.id === 'dev-ipad')).toBe(false);
    state = demoReducer(state, { type: 'REMOVE_DEVICE', id: 'dev-pixel' });
    expect(state.devices.some((d) => d.id === 'dev-pixel' && d.isCurrent)).toBe(true);
  });

  it('stores theme, language, text size, motion, notification and demo-state preferences', () => {
    let state = createInitialState(NOW, true);
    state = demoReducer(state, { type: 'SET_THEME', theme: 'dark' });
    state = demoReducer(state, { type: 'SET_LANGUAGE', language: 'zh-CN' });
    state = demoReducer(state, { type: 'SET_TEXT_SIZE', textSize: 'large' });
    state = demoReducer(state, { type: 'SET_REDUCE_MOTION', value: true });
    state = demoReducer(state, { type: 'SET_NOTIFICATION', key: 'security', value: true });
    state = demoReducer(state, { type: 'SET_SCENARIO', scenario: 'error' });
    state = demoReducer(state, { type: 'SET_OFFLINE', value: true });
    expect(state.preferences).toMatchObject({ theme: 'dark', language: 'zh-CN', textSize: 'large', reduceMotion: true, demoScenario: 'error', offline: true });
    expect(state.preferences.notifications.security).toBe(true);
  });

  it('resets demo data, replays welcome, and keeps onboarded true after a reset', () => {
    let state = createInitialState(NOW, true);
    state = demoReducer(state, { type: 'DELETE_ACCOUNT', id: 'acc-alder' });
    state = demoReducer(state, { type: 'RESET_DEMO', now: NOW + 500 });
    expect(state.onboarded).toBe(true);
    expect(state.accounts).toHaveLength(4);
    expect(state.preferences.language).toBe('en');
    state = demoReducer(state, { type: 'REPLAY_WELCOME' });
    expect(state.onboarded).toBe(false);
  });
});

describe('Translations', () => {
  it('provides English, Simplified Chinese and Bahasa Melayu for every key', () => {
    const keys = Object.keys(dictionaries.en).sort();
    expect(Object.keys(dictionaries['zh-CN']).sort()).toEqual(keys);
    expect(Object.keys(dictionaries.ms).sort()).toEqual(keys);
    expect(dictionaries['zh-CN']['welcome.start']).not.toBe(dictionaries.en['welcome.start']);
    expect(dictionaries.ms['welcome.start']).not.toBe(dictionaries.en['welcome.start']);
    expect(translate('zh-CN', 'auth.copyAria', { service: 'Alder' })).toContain('Alder');
    expect(translate('ms', 'requests.pendingTab')).toBe('Menunggu');
  });
});
