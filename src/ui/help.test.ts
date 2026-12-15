// Writing help content, the developer password gate, and objective navigation.
import { describe, expect, it, vi } from 'vitest';
import { HELP } from '../data/help';
import { exitToward, areaOfThing } from '../systems/navigation';

describe('writing help content', () => {
  it('every kind has an official rubric section and step-linked advice', () => {
    for (const k of ['saq', 'leq', 'dbq'] as const) {
      const h = HELP[k];
      expect(h.sections.filter((s) => s.official).length).toBe(1);
      expect(h.sections.every((s) => s.body.length > 0)).toBe(true);
    }
    const maxStep = { saq: -1, leq: 3, dbq: 4 };
    for (const k of ['saq', 'leq', 'dbq'] as const) for (const s of HELP[k].sections) for (const st of s.steps ?? []) expect(st <= maxStep[k] && st >= 0).toBe(true);
  });
  it('rubric summaries carry the official point values', () => {
    const text = (k: 'saq' | 'leq' | 'dbq') => JSON.stringify(HELP[k].sections.find((s) => s.official));
    expect(text('saq')).toMatch(/1 point, so a question is worth 3 points/);
    expect(text('leq')).toMatch(/6 points/);
    expect(text('dbq')).toMatch(/7 points/);
    expect(text('dbq')).toMatch(/at least three documents/);
    expect(text('dbq')).toMatch(/at least four documents/);
    expect(text('dbq')).toMatch(/at least two documents/);
  });
  it('examples never use the topics of Chronicle\'s own prompts', () => {
    const banned = /mughal|ottoman|akbar|janissar|devshirme|monsoon|mongol|zheng he|swahili|kilwa|indian ocean|silk road/i;
    for (const k of ['saq', 'leq', 'dbq'] as const) for (const s of HELP[k].sections) for (const b of s.body) {
      if (typeof b === 'object' && 'example' in b) expect(banned.test(b.example + b.label)).toBe(false);
    }
  });
  it('never claims Chronicle\'s score is an AP score', () => {
    for (const k of ['saq', 'leq', 'dbq'] as const) expect(JSON.stringify(HELP[k])).toMatch(/not an AP score/);
  });
});

describe('developer password', () => {
  // dev.ts loads the cloud module, which needs a few browser globals (the tests run in Node).
  const store = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v), removeItem: (k: string) => store.delete(k) },
    window: globalThis, dispatchEvent: () => true,
    document: { addEventListener: () => {}, visibilityState: 'visible' },
  });
  it('accepts the local default only in a development build, and locks out after 5 failures', async () => {
    vi.resetModules();
    vi.stubEnv('DEV', true);
    const dev = await import('../dev');
    expect(dev.devAvailable()).toBe(true);
    expect(dev.devNeedsEmail()).toBe(false);
    expect(await dev.checkDevPassword('chronicle-dev', 1000)).toBe(null);
    for (let i = 0; i < 4; i++) expect(await dev.checkDevPassword('nope', 1000)).toBe('Incorrect password.');
    expect(await dev.checkDevPassword('nope', 1000)).toBe('Incorrect password.');
    expect(await dev.checkDevPassword('chronicle-dev', 2000)).toMatch(/Try again in 29 s/);
    expect(await dev.checkDevPassword('chronicle-dev', 40000)).toBe(null);
  });
  it('uses the hash from .env instead of the default when one is set', async () => {
    vi.resetModules();
    vi.stubEnv('DEV', true);
    // SHA-256 of "team-secret"
    vi.stubEnv('VITE_DEV_PASSWORD_SHA256', '7509900f69b7d4f018b111f107a6c7fc92e3664ccaff6ed2c397bf02f5afe725');
    const dev = await import('../dev');
    expect(await dev.checkDevPassword('chronicle-dev', 1000)).toBe('Incorrect password.');
    expect(await dev.checkDevPassword('team-secret', 1000)).toBe(null);
  });
  it('is unavailable in a production build without Supabase', async () => {
    vi.resetModules();
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_SUPABASE_URL', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    const dev = await import('../dev');
    expect(dev.devAvailable()).toBe(false);
    expect(await dev.checkDevPassword('chronicle-dev')).toBe('Not available.');
  });
});

describe('objective navigation', () => {
  it('points toward the right exit', () => {
    expect(exitToward('crossroads', 'caravanserai')).toBe('cr_caravanserai');
    expect(exitToward('crossroads', 'bazaar')).toBe('cr_to_port');
    expect(exitToward('bazaar', 'crossroads')).toBe('ba_to_po');
    expect(exitToward('warehouse', 'divan')).toBe('wh_out');
    expect(exitToward('port', 'caravanserai')).toBe('po_to_cr');
    expect(exitToward('port', 'port')).toBe(undefined);
  });
  it('knows where things are', () => {
    expect(areaOfThing('liwen')).toBe('caravanserai');
    expect(areaOfThing('f_kamal')).toBe('warehouse');
  });
});
