import type { DemoAccount, DemoService } from './types';

/**
 * Fictional, bundled demo catalog. None of these are real accounts, real secrets,
 * or values accepted by any authentication server. The manual-add UI only lets
 * the visitor choose from this fixed list — there is no free-form key input.
 */
export const DEMO_SERVICES: DemoService[] = [
  {
    id: 'alder', nameKey: 'service.alder', glyph: 'leaf', hue: '#137C68', tint: '#E2F5EF',
    sampleLabel: 'Work account', sampleEmail: 'demo@alder.example', demoKey: 'DEMO-ALDR-7Q2K',
  },
  {
    id: 'northstar', nameKey: 'service.northstar', glyph: 'star', hue: '#3862D8', tint: '#E9EEFF',
    sampleLabel: 'Personal inbox', sampleEmail: 'personal@northstar.example', demoKey: 'DEMO-NRTH-4M8P',
  },
  {
    id: 'lumen', nameKey: 'service.lumen', glyph: 'sun', hue: '#B97816', tint: '#FFF1D8',
    sampleLabel: 'Studio notes', sampleEmail: 'notes@lumen.example', demoKey: 'DEMO-LUMN-9C3V',
  },
  {
    id: 'orbit', nameKey: 'service.orbit', glyph: 'orbit', hue: '#6D49C9', tint: '#F0EAFF',
    sampleLabel: 'Side project', sampleEmail: 'studio@orbit.example', demoKey: 'DEMO-ORBT-2H6N',
  },
  {
    id: 'harbor', nameKey: 'service.harbor', glyph: 'harbor', hue: '#B64E66', tint: '#FFE9EF',
    sampleLabel: 'Design studio', sampleEmail: 'hello@harbor.example', demoKey: 'DEMO-HRB-R-5T1S',
  },
];

export function getDemoService(id: string): DemoService {
  return DEMO_SERVICES.find((service) => service.id === id) ?? DEMO_SERVICES[0];
}

export function hasDemoAccountForService(accounts: DemoAccount[], serviceId: string): boolean {
  return accounts.some((account) => account.serviceId === serviceId);
}
