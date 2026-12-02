import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { extendPremium, generatePremiumCode, isPremiumActive, normalizePremiumCode, parsePremiumConfig, PREMIUM_ELIGIBLE_MODULES, PREMIUM_EXTRA_KEYS, premiumBlockedExtras, premiumDaysLeft, premiumLockedModules } from '../src';

const now = new Date('2026-12-01T12:00:00Z');
const inDays = (d: number) => new Date(now.getTime() + d * 86_400_000);

describe('Premium-Konfiguration', () => {
  it('Standard: Sperre aus, keine Module', () => {
    expect(parsePremiumConfig(undefined)).toEqual({ enabled: false, modules: [], info: null, link: null, remindDays: 7, extras: [...PREMIUM_EXTRA_KEYS], freeLimits: { ticketPanels: 1, ticketCategories: 10, mbTemplates: 10 } });
  });
  it('verwirft Systemmodule, Unbekanntes, Duplikate und unsichere Links', () => {
    const c = parsePremiumConfig({ enabled: true, modules: ['cad', 'core', 'gibtsnicht', 'cad', 5], link: 'http://x.de', info: '  ', remindDays: 999 });
    expect(c.modules).toEqual(['cad']);
    expect(c.link).toBeNull();
    expect(c.info).toBeNull();
    expect(c.remindDays).toBe(60);
    expect(PREMIUM_ELIGIBLE_MODULES).not.toContain('core');
  });
});

describe('Premium-Status', () => {
  const cfg = parsePremiumConfig({ enabled: true, modules: ['cad', 'message_builder'] });
  it('ohne Premium sind die Premium-Module gesperrt', () => {
    expect(premiumLockedModules(cfg, null, now)).toEqual(['cad', 'message_builder']);
    expect(premiumLockedModules(cfg, { expiresAt: inDays(-1) }, now)).toEqual(['cad', 'message_builder']);
  });
  it('mit aktivem oder dauerhaftem Premium nichts gesperrt', () => {
    expect(premiumLockedModules(cfg, { expiresAt: inDays(3) }, now)).toEqual([]);
    expect(premiumLockedModules(cfg, { expiresAt: null }, now)).toEqual([]);
  });
  it('Sperre aus → nie etwas gesperrt', () => {
    expect(premiumLockedModules({ ...cfg, enabled: false }, null, now)).toEqual([]);
  });
  it('Resttage', () => {
    expect(premiumDaysLeft({ expiresAt: inDays(2.5) }, now)).toBe(3);
    expect(premiumDaysLeft({ expiresAt: null }, now)).toBeNull();
    expect(premiumDaysLeft(null, now)).toBe(0);
    expect(isPremiumActive({ expiresAt: now }, now)).toBe(false);
  });
});

describe('Premium-Extras', () => {
  it('nur gewählte Extras, nur ohne Premium, nur mit Sperre', () => {
    const cfg = parsePremiumConfig({ enabled: true, extras: ['branding', 'gibtsnicht', 'branding'], freeLimits: { ticketPanels: 3, mbTemplates: -5 } });
    expect(cfg.extras).toEqual(['branding']);
    expect(cfg.freeLimits).toEqual({ ticketPanels: 3, ticketCategories: 10, mbTemplates: 0 });
    expect(premiumBlockedExtras(cfg, null, now)).toEqual(['branding']);
    expect(premiumBlockedExtras(cfg, { expiresAt: null }, now)).toEqual([]);
    expect(premiumBlockedExtras({ ...cfg, enabled: false }, null, now)).toEqual([]);
    expect(parsePremiumConfig({ extras: [] }).extras).toEqual([]);
  });
});

describe('Verlängern', () => {
  it('läuft noch → ab bisherigem Ende', () => {
    expect(extendPremium({ expiresAt: inDays(10) }, 30, now)).toEqual({ expiresAt: inDays(40) });
  });
  it('abgelaufen oder neu → ab jetzt', () => {
    expect(extendPremium({ expiresAt: inDays(-10) }, 30, now)).toEqual({ expiresAt: inDays(30) });
    expect(extendPremium(null, 7, now)).toEqual({ expiresAt: inDays(7) });
  });
  it('dauerhaft', () => {
    expect(extendPremium({ expiresAt: inDays(5) }, null, now)).toEqual({ expiresAt: null });
    expect(extendPremium({ expiresAt: null }, 30, now)).toHaveProperty('error');
  });
  it('ungültige Laufzeit', () => {
    expect(extendPremium(null, 0, now)).toHaveProperty('error');
    expect(extendPremium(null, 1.5, now)).toHaveProperty('error');
  });
});

describe('Codes', () => {
  it('Format und Eindeutigkeit', () => {
    const codes = new Set(Array.from({ length: 500 }, () => generatePremiumCode((n) => randomBytes(n))));
    expect(codes.size).toBe(500);
    for (const c of codes) expect(normalizePremiumCode(c)).toBe(c);
  });
  it('Eingabe wird vereinheitlicht', () => {
    expect(normalizePremiumCode(' prem abcd efgh jkmn ')).toBe('PREM-ABCD-EFGH-JKMN');
    expect(normalizePremiumCode('abcdefghjkmn')).toBe('PREM-ABCD-EFGH-JKMN');
  });
  it('ungültige Zeichen/Länge → null', () => {
    expect(normalizePremiumCode('PREM-ABCD-EFGH-JKM0')).toBeNull();
    expect(normalizePremiumCode('PREM-ABCD-EFGH')).toBeNull();
    expect(normalizePremiumCode('')).toBeNull();
  });
});
