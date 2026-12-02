import { describe, expect, it } from 'vitest';
import { extendPremium, ownerGateMessage, premiumReminderStage, normalizePremiumCode, premiumLockedModules, premiumRank, premiumState, type PremiumGrant } from '../src/server-premium';

const now = new Date('2026-12-01T12:00:00Z');
const grant = (over: Partial<PremiumGrant> = {}): PremiumGrant => ({ tier: 'premium', since: '2026-11-01T00:00:00Z', expiresAt: '2026-12-11T12:00:00Z', note: null, source: 'owner', ...over });

describe('Server-Premium', () => {
  it('Stand: aktiv mit Resttagen, unbegrenzt, abgelaufen, keiner', () => {
    expect(premiumState(grant(), now)).toMatchObject({ active: true, tier: 'premium', daysLeft: 10 });
    expect(premiumState(grant({ expiresAt: null }), now)).toMatchObject({ active: true, daysLeft: null });
    expect(premiumState(grant({ expiresAt: '2026-12-01T11:59:59Z' }), now)).toMatchObject({ active: false, tier: null, expired: true });
    expect(premiumState(undefined, now)).toMatchObject({ active: false, expired: false });
  });

  it('Verlängern: ab bisherigem Ende, abgelaufen ab jetzt, unbegrenzt bleibt unbegrenzt', () => {
    expect(extendPremium('2026-12-11T12:00:00.000Z', 30, now)).toBe('2027-01-10T12:00:00.000Z');
    expect(extendPremium('2026-11-01T00:00:00.000Z', 1, now)).toBe('2026-12-02T12:00:00.000Z');
    expect(extendPremium(null, 30, now, true)).toBeNull();
    expect(extendPremium(null, 30, now, false)).toBe('2026-12-31T12:00:00.000Z');
    expect(extendPremium('2026-12-11T12:00:00.000Z', null, now)).toBeNull();
  });

  it('gesperrte Module nach Stufe; Systemmodule und unbekannte nie', () => {
    const locked = { cad: 'premium', support: 'premium_plus', core: 'premium', gibtsnicht: 'premium' } as const;
    expect(premiumLockedModules(locked, premiumState(undefined, now)).sort()).toEqual(['cad', 'support']);
    expect(premiumLockedModules(locked, premiumState(grant(), now))).toEqual(['support']);
    expect(premiumLockedModules(locked, premiumState(grant({ tier: 'premium_plus' }), now))).toEqual([]);
    expect(premiumLockedModules(locked, premiumState(grant({ tier: 'premium_plus', expiresAt: '2026-01-01T00:00:00Z' }), now)).sort()).toEqual(['cad', 'support']);
    expect(premiumLockedModules({}, premiumState(undefined, now))).toEqual([]);
  });

  it('Rang und Code-Normalisierung', () => {
    expect([premiumRank(null), premiumRank('premium'), premiumRank('premium_plus')]).toEqual([0, 1, 2]);
    expect(normalizePremiumCode(' prem-ab12 cd34 ')).toBe('PREMAB12CD34');
  });

  it('Erinnerungsstufen', () => {
    expect(premiumReminderStage(premiumState(grant({ expiresAt: '2027-01-01T00:00:00Z' }), now))).toBeNull();
    expect(premiumReminderStage(premiumState(grant(), now))).toBeNull(); // 10 Tage
    expect(premiumReminderStage(premiumState(grant({ expiresAt: '2026-12-06T12:00:00Z' }), now))).toBe('d7');
    expect(premiumReminderStage(premiumState(grant({ expiresAt: '2026-12-02T10:00:00Z' }), now))).toBe('d1');
    expect(premiumReminderStage(premiumState(grant({ expiresAt: '2026-12-01T00:00:00Z' }), now))).toBe('expired');
    expect(premiumReminderStage(premiumState(grant({ expiresAt: null }), now))).toBeNull();
  });

  it('Sperren und Wartung im Bot; der Owner ist ausgenommen', () => {
    const s = { ownerId: '1', maintenance: { on: false, message: '' }, blockedGuilds: ['g1'], blockedUsers: ['u1'] };
    expect(ownerGateMessage(s, 'u2', 'g2')).toBeNull();
    expect(ownerGateMessage(s, 'u1', 'g2')).toMatch(/Du bist/);
    expect(ownerGateMessage(s, 'u2', 'g1')).toMatch(/Server/);
    expect(ownerGateMessage(s, '1', 'g1')).toBeNull();
    expect(ownerGateMessage({ ...s, maintenance: { on: true, message: 'Update' } }, 'u2', null)).toBe('🛠️ Update');
    expect(ownerGateMessage(null, 'u1', 'g1')).toBeNull();
  });
});
