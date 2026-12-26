export type ScanSampleKind = 'valid' | 'expired' | 'invalid' | 'processed';

export interface ScanDemoSample {
  id: string;
  kind: ScanSampleKind;
  serviceId: string;
  accountLabel: string;
  accountEmail: string;
  device: string;
  browser: string;
  location: string;
  requestedAgoMs: number;
  processedStatus?: 'approved' | 'denied';
}

/** Fictional, bundled QR samples for the Scan to Sign In demo. No real tokens. */
export const SCAN_SAMPLES: ScanDemoSample[] = [
  {
    id: 'scan-valid', kind: 'valid', serviceId: 'alder', accountLabel: 'Work account',
    accountEmail: 'demo@alder.example', device: 'MacBook Air', browser: 'Chrome 132 on macOS',
    location: 'Kuala Lumpur, Malaysia (approximate)', requestedAgoMs: 24_000,
  },
  {
    id: 'scan-expired', kind: 'expired', serviceId: 'northstar', accountLabel: 'Personal inbox',
    accountEmail: 'personal@northstar.example', device: 'Windows desktop', browser: 'Edge on Windows 11',
    location: 'Penang, Malaysia (approximate)', requestedAgoMs: 6 * 60_000,
  },
  {
    id: 'scan-invalid', kind: 'invalid', serviceId: 'orbit', accountLabel: '—',
    accountEmail: '', device: '—', browser: '—', location: '—', requestedAgoMs: 0,
  },
  {
    id: 'scan-processed', kind: 'processed', serviceId: 'harbor', accountLabel: 'Design studio',
    accountEmail: 'hello@harbor.example', device: 'MacBook Air', browser: 'Safari on macOS',
    location: 'Kuala Lumpur, Malaysia (approximate)', requestedAgoMs: 2 * 60 * 60_000, processedStatus: 'approved',
  },
];
