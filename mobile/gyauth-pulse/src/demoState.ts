import { DEMO_SERVICES, getDemoService, hasDemoAccountForService } from './catalog';
import type {
  ActivityEvent, ActivityStatus, DemoAccount, DemoAction, DemoPreferences, DemoState, DenyReason,
  SignInRequest,
} from './types';

export const DEMO_STORAGE_KEY = 'gyauth-pulse-demo-state-v1';
export const DEMO_VERSION = 1 as const;

export const DEFAULT_PREFERENCES: DemoPreferences = {
  theme: 'system',
  language: 'en',
  reduceMotion: false,
  textSize: 'normal',
  notifications: { requests: true, results: true, security: false },
  demoScenario: 'normal',
  offline: false,
};

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export function createInitialState(now: number = Date.now(), onboarded = false): DemoState {
  const accounts: DemoAccount[] = [
    { id: 'acc-alder', serviceId: 'alder', label: 'Work account', email: 'demo@alder.example', favorite: true, lastUsedAt: now - MINUTE, addedAt: now - 42 * DAY },
    { id: 'acc-northstar', serviceId: 'northstar', label: 'Personal inbox', email: 'personal@northstar.example', favorite: false, lastUsedAt: now - 6 * MINUTE, addedAt: now - 28 * DAY },
    { id: 'acc-orbit', serviceId: 'orbit', label: 'Side project', email: 'studio@orbit.example', favorite: true, lastUsedAt: now - HOUR, addedAt: now - 19 * DAY },
    { id: 'acc-lumen', serviceId: 'lumen', label: 'Studio notes', email: 'notes@lumen.example', favorite: false, lastUsedAt: now - DAY, addedAt: now - 9 * DAY },
  ];

  const requests: SignInRequest[] = [
    {
      id: 'req-alder', serviceId: 'alder', accountLabel: 'Work account', accountEmail: 'demo@alder.example',
      device: 'Windows desktop', browser: 'Chrome 132 on Windows 11', location: 'Kuala Lumpur, Malaysia (approximate)',
      createdAt: now - 22_000, expiresAt: now + 8 * MINUTE, status: 'pending', matchNumber: '47',
    },
    {
      id: 'req-northstar', serviceId: 'northstar', accountLabel: 'Personal inbox', accountEmail: 'personal@northstar.example',
      device: 'iPhone 15', browser: 'Safari on iOS 18', location: 'Penang, Malaysia (approximate)',
      createdAt: now - 48_000, expiresAt: now + 6 * MINUTE, status: 'pending', matchNumber: '82',
    },
    {
      id: 'req-harbor-done', serviceId: 'harbor', accountLabel: 'Design studio', accountEmail: 'hello@harbor.example',
      device: 'MacBook Air', browser: 'Safari on macOS', location: 'Kuala Lumpur, Malaysia (approximate)',
      createdAt: now - 2 * HOUR - 40_000, expiresAt: now - 2 * HOUR - 10_000, status: 'approved', matchNumber: '19', resolvedAt: now - 2 * HOUR,
    },
    {
      id: 'req-orbit-done', serviceId: 'orbit', accountLabel: 'Side project', accountEmail: 'studio@orbit.example',
      device: 'Unknown Linux desktop', browser: 'Firefox on Linux', location: 'Singapore (approximate)',
      createdAt: now - DAY - 50_000, expiresAt: now - DAY - 20_000, status: 'denied', matchNumber: '63', resolvedAt: now - DAY - 32_000,
      denyReason: 'unrecognized_device',
    },
    {
      id: 'req-lumen-done', serviceId: 'lumen', accountLabel: 'Studio notes', accountEmail: 'notes@lumen.example',
      device: 'Windows desktop', browser: 'Edge on Windows 11', location: 'Johor Bahru, Malaysia (approximate)',
      createdAt: now - DAY - 3 * HOUR, expiresAt: now - DAY - 2 * HOUR - 59 * MINUTE, status: 'expired', matchNumber: '08', resolvedAt: now - DAY - 2 * HOUR - 59 * MINUTE,
    },
  ];

  const activity: ActivityEvent[] = [
    { id: 'act-harbor', requestId: 'req-harbor-done', serviceId: 'harbor', accountLabel: 'Design studio', status: 'approved', occurredAt: now - 2 * HOUR, device: 'MacBook Air', location: 'Kuala Lumpur, Malaysia' },
    { id: 'act-orbit', requestId: 'req-orbit-done', serviceId: 'orbit', accountLabel: 'Side project', status: 'denied', occurredAt: now - DAY - 32_000, device: 'Unknown Linux desktop', location: 'Singapore', denyReason: 'unrecognized_device' },
    { id: 'act-lumen', requestId: 'req-lumen-done', serviceId: 'lumen', accountLabel: 'Studio notes', status: 'expired', occurredAt: now - DAY - 2 * HOUR - 59 * MINUTE, device: 'Windows desktop', location: 'Johor Bahru, Malaysia' },
    { id: 'act-alder-old', serviceId: 'alder', accountLabel: 'Work account', status: 'approved', occurredAt: now - 2 * DAY - 4 * HOUR, device: 'Windows desktop', location: 'Kuala Lumpur, Malaysia' },
  ];

  return {
    version: DEMO_VERSION,
    onboarded,
    accounts,
    requests,
    activity,
    devices: [
      { id: 'dev-pixel', name: 'Cobalt Pixel 9', kind: 'phone', platform: 'Android 16', lastActiveAt: now - 14_000, addedAt: now - 94 * DAY, isCurrent: true },
      { id: 'dev-ipad', name: 'Harbor iPad Air', kind: 'tablet', platform: 'iPadOS 18', lastActiveAt: now - 2 * HOUR, addedAt: now - 48 * DAY, isCurrent: false },
      { id: 'dev-galaxy', name: 'Slate Galaxy Tab', kind: 'tablet', platform: 'Android 15', lastActiveAt: now - 26 * HOUR, addedAt: now - 21 * DAY, isCurrent: false },
    ],
    preferences: { ...DEFAULT_PREFERENCES, notifications: { ...DEFAULT_PREFERENCES.notifications } },
  };
}

export function saveDemoState(state: DemoState, storage: Storage | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The demo still works in memory when storage is unavailable or full.
  }
}

export function loadDemoState(storage: Storage | undefined = globalThis.localStorage, now: number = Date.now()): DemoState {
  try {
    const raw = storage?.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createInitialState(now);
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    if (parsed.version !== DEMO_VERSION || !Array.isArray(parsed.accounts) || !Array.isArray(parsed.requests)
      || !Array.isArray(parsed.activity) || !Array.isArray(parsed.devices) || typeof parsed.preferences !== 'object') {
      return createInitialState(now);
    }
    const defaults = createInitialState(now);
    return {
      version: DEMO_VERSION,
      onboarded: parsed.onboarded === true,
      accounts: parsed.accounts,
      requests: parsed.requests,
      activity: parsed.activity,
      devices: parsed.devices,
      preferences: {
        ...defaults.preferences,
        ...parsed.preferences,
        notifications: { ...defaults.preferences.notifications, ...(parsed.preferences?.notifications ?? {}) },
      },
    };
  } catch {
    return createInitialState(now);
  }
}

function statusForEvent(request: SignInRequest, status: ActivityStatus, now: number): ActivityEvent {
  return {
    id: `act-${request.id}-${status}`,
    requestId: request.id,
    serviceId: request.serviceId,
    accountLabel: request.accountLabel,
    status,
    occurredAt: now,
    device: request.device,
    location: request.location.replace(/\s*\(approximate\)\s*$/i, ''),
    ...(request.denyReason ? { denyReason: request.denyReason } : {}),
  };
}

/** Resolve one pending request exactly once. Returns null when it is already handled. */
function resolveRequest(
  state: DemoState,
  id: string,
  status: Exclude<ActivityStatus, 'expired'> | 'expired',
  now: number,
  denyReason?: DenyReason,
): DemoState {
  const request = state.requests.find((item) => item.id === id);
  if (!request || request.status !== 'pending') return state;
  const updated: SignInRequest = {
    ...request,
    status,
    resolvedAt: now,
    ...(status === 'denied' && denyReason ? { denyReason } : {}),
  };
  const requests = state.requests.map((item) => (item.id === id ? updated : item));
  // Idempotency guard: an activity entry id is tied to request + outcome.
  const eventId = `act-${id}-${status}`;
  if (state.activity.some((item) => item.id === eventId)) return { ...state, requests };
  return { ...state, requests, activity: [statusForEvent(updated, status, now), ...state.activity] };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'START_DEMO':
      return { ...state, onboarded: true };
    case 'REPLAY_WELCOME':
      return { ...state, onboarded: false };
    case 'RESET_DEMO':
      return createInitialState(action.now, true);
    case 'SET_THEME':
      return { ...state, preferences: { ...state.preferences, theme: action.theme } };
    case 'SET_LANGUAGE':
      return { ...state, preferences: { ...state.preferences, language: action.language } };
    case 'SET_TEXT_SIZE':
      return { ...state, preferences: { ...state.preferences, textSize: action.textSize } };
    case 'SET_REDUCE_MOTION':
      return { ...state, preferences: { ...state.preferences, reduceMotion: action.value } };
    case 'SET_NOTIFICATION':
      return { ...state, preferences: { ...state.preferences, notifications: { ...state.preferences.notifications, [action.key]: action.value } } };
    case 'SET_SCENARIO':
      return { ...state, preferences: { ...state.preferences, demoScenario: action.scenario } };
    case 'SET_OFFLINE':
      return { ...state, preferences: { ...state.preferences, offline: action.value } };
    case 'ADD_ACCOUNT': {
      const service = DEMO_SERVICES.find((item) => item.id === action.serviceId);
      if (!service || hasDemoAccountForService(state.accounts, service.id)) return state;
      const account: DemoAccount = {
        id: `acc-${service.id}`, serviceId: service.id, label: service.sampleLabel, email: service.sampleEmail,
        favorite: false, lastUsedAt: action.now, addedAt: action.now,
      };
      return { ...state, accounts: [...state.accounts, account] };
    }
    case 'TOGGLE_FAVORITE':
      return { ...state, accounts: state.accounts.map((item) => (item.id === action.id ? { ...item, favorite: !item.favorite } : item)) };
    case 'RENAME_ACCOUNT': {
      const label = action.label.trim().replace(/\s+/g, ' ').slice(0, 36);
      if (!label) return state;
      return { ...state, accounts: state.accounts.map((item) => (item.id === action.id ? { ...item, label } : item)) };
    }
    case 'DELETE_ACCOUNT':
      return { ...state, accounts: state.accounts.filter((item) => item.id !== action.id) };
    case 'MARK_USED':
      return { ...state, accounts: state.accounts.map((item) => (item.id === action.id ? { ...item, lastUsedAt: action.now } : item)) };
    case 'APPROVE_REQUEST':
      return resolveRequest(state, action.id, 'approved', action.now);
    case 'DENY_REQUEST':
      return resolveRequest(state, action.id, 'denied', action.now, action.reason);
    case 'EXPIRE_REQUEST':
      return resolveRequest(state, action.id, 'expired', action.now);
    case 'SCAN_DECISION': {
      // Scan to Sign In is a separate local demo action from adding a TOTP account.
      if (state.activity.some((item) => item.requestId === 'scan-demo-request')) return state;
      return {
        ...state,
        activity: [{
          id: `act-scan-demo-${action.decision}`,
          requestId: 'scan-demo-request',
          serviceId: 'alder',
          accountLabel: 'Work account',
          status: action.decision,
          occurredAt: action.now,
          device: 'MacBook Air',
          location: 'Kuala Lumpur, Malaysia',
          ...(action.decision === 'denied' ? { denyReason: 'unrecognized_device' as const } : {}),
        }, ...state.activity],
      };
    }
    case 'TICK': {
      let next = state;
      for (const request of state.requests) {
        if (request.status === 'pending' && request.expiresAt <= action.now) {
          next = resolveRequest(next, request.id, 'expired', action.now);
        }
      }
      return next;
    }
    case 'RENAME_DEVICE': {
      const name = action.name.trim().replace(/\s+/g, ' ').slice(0, 40);
      if (!name) return state;
      return { ...state, devices: state.devices.map((item) => (item.id === action.id ? { ...item, name } : item)) };
    }
    case 'REMOVE_DEVICE':
      return { ...state, devices: state.devices.filter((item) => item.id !== action.id || item.isCurrent) };
    default:
      return state;
  }
}

export function pendingRequestCount(state: DemoState): number {
  return state.requests.filter((item) => item.status === 'pending').length;
}

export function processedRequests(state: DemoState): SignInRequest[] {
  return state.requests.filter((item) => item.status !== 'pending').sort((a, b) => (b.resolvedAt ?? b.createdAt) - (a.resolvedAt ?? a.createdAt));
}

export function accountForService(accounts: DemoAccount[], serviceId: string): DemoAccount | undefined {
  return accounts.find((item) => item.serviceId === serviceId);
}

export function serviceForAccount(account: DemoAccount) {
  return getDemoService(account.serviceId);
}
