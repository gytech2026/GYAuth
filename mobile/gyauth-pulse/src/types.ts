export type Language = 'en' | 'zh-CN' | 'ms';
export type ThemePreference = 'system' | 'light' | 'dark';
export type TextSizePreference = 'normal' | 'large';
export type DemoScenario = 'normal' | 'empty' | 'loading' | 'error';
export type RequestStatus = 'pending' | 'approved' | 'denied' | 'expired';
export type ActivityStatus = 'approved' | 'denied' | 'expired';
export type DenyReason = 'not_me' | 'unrecognized_device' | 'something_wrong';
export type ServiceGlyph = 'leaf' | 'star' | 'sun' | 'orbit' | 'harbor';
export type DeviceKind = 'phone' | 'tablet' | 'laptop';

export interface DemoService {
  id: string;
  nameKey: string;
  glyph: ServiceGlyph;
  hue: string;
  tint: string;
  sampleLabel: string;
  sampleEmail: string;
  /** A deliberately fake, human-readable placeholder — never a TOTP secret. */
  demoKey: string;
}

export interface DemoAccount {
  id: string;
  serviceId: string;
  label: string;
  email: string;
  favorite: boolean;
  lastUsedAt: number;
  addedAt: number;
}

export interface SignInRequest {
  id: string;
  serviceId: string;
  accountLabel: string;
  accountEmail: string;
  device: string;
  browser: string;
  location: string;
  createdAt: number;
  expiresAt: number;
  status: RequestStatus;
  matchNumber: string;
  resolvedAt?: number;
  denyReason?: DenyReason;
}

export interface ActivityEvent {
  id: string;
  requestId?: string;
  serviceId: string;
  accountLabel: string;
  status: ActivityStatus;
  occurredAt: number;
  device: string;
  location: string;
  denyReason?: DenyReason;
}

export interface DemoDevice {
  id: string;
  name: string;
  kind: DeviceKind;
  platform: string;
  lastActiveAt: number;
  addedAt: number;
  isCurrent: boolean;
}

export interface NotificationPreferences {
  requests: boolean;
  results: boolean;
  security: boolean;
}

export interface DemoPreferences {
  theme: ThemePreference;
  language: Language;
  reduceMotion: boolean;
  textSize: TextSizePreference;
  notifications: NotificationPreferences;
  demoScenario: DemoScenario;
  offline: boolean;
}

export interface DemoState {
  version: 1;
  onboarded: boolean;
  accounts: DemoAccount[];
  requests: SignInRequest[];
  activity: ActivityEvent[];
  devices: DemoDevice[];
  preferences: DemoPreferences;
}

export type DemoAction =
  | { type: 'START_DEMO' }
  | { type: 'REPLAY_WELCOME' }
  | { type: 'RESET_DEMO'; now: number }
  | { type: 'SET_THEME'; theme: ThemePreference }
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'SET_TEXT_SIZE'; textSize: TextSizePreference }
  | { type: 'SET_REDUCE_MOTION'; value: boolean }
  | { type: 'SET_NOTIFICATION'; key: keyof NotificationPreferences; value: boolean }
  | { type: 'SET_SCENARIO'; scenario: DemoScenario }
  | { type: 'SET_OFFLINE'; value: boolean }
  | { type: 'ADD_ACCOUNT'; serviceId: string; now: number }
  | { type: 'TOGGLE_FAVORITE'; id: string }
  | { type: 'RENAME_ACCOUNT'; id: string; label: string }
  | { type: 'DELETE_ACCOUNT'; id: string }
  | { type: 'MARK_USED'; id: string; now: number }
  | { type: 'APPROVE_REQUEST'; id: string; now: number }
  | { type: 'DENY_REQUEST'; id: string; reason: DenyReason; now: number }
  | { type: 'EXPIRE_REQUEST'; id: string; now: number }
  | { type: 'SCAN_DECISION'; decision: 'approved' | 'denied'; now: number }
  | { type: 'RENAME_DEVICE'; id: string; name: string }
  | { type: 'REMOVE_DEVICE'; id: string }
  | { type: 'TICK'; now: number };
