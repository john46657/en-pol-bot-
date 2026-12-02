import type { Prisma, PrismaClient } from '@prisma/client';
import { isPremiumTier, premiumLockedModules, premiumState, type PremiumGrant, type PremiumTier } from '@enrp/shared';
import { runInGuild } from '../common/guild-context';

/** Gutschein: nur der SHA-256 des Codes wird gespeichert; den Klartext sieht der Owner einmal beim Erstellen. */
export interface PremiumCode { id: string; hash: string; hint: string; tier: PremiumTier; days: number | null; note: string | null; createdAt: string; usedAt: string | null; usedBy: string | null; usedByName: string | null }
export interface PremiumHistory { at: string; guildId: string; name: string; action: 'grant' | 'extend' | 'revoke' | 'redeem' | 'trial'; tier: PremiumTier | null; expiresAt: string | null; note: string | null; by: string }
export interface PremiumData {
  servers: Record<string, PremiumGrant>; locked: Record<string, PremiumTier>; codes: PremiumCode[]; history: PremiumHistory[];
  /** Testphase, die Server selbst einmal starten können (`days = 0` = aus) */
  trial: { days: number; tier: PremiumTier };
  /** Server → Zeitpunkt der genutzten Testphase (bleibt auch nach Entzug: je Server nur einmal) */
  trials: Record<string, string>;
  /** Ablauf-Erinnerungen per Direktnachricht an den Owner */
  remind: boolean;
  /** Server → zuletzt gemeldete Stufe samt Ablaufdatum (`d7@2026-…`), damit nichts doppelt kommt */
  notified: Record<string, string>;
}

export const PREMIUM_KEY = 'owner.premium';
const TTL = 5_000;
let cache: { at: number; data: PremiumData } | null = null;
type Db = Pick<PrismaClient, 'systemSetting'>;

const empty = (): PremiumData => ({ servers: {}, locked: {}, codes: [], history: [], trial: { days: 0, tier: 'premium' }, trials: {}, remind: true, notified: {} });

/** Gespeicherten Stand lesen (5 s zwischengespeichert; ungültige Teile werden verworfen statt zu werfen). */
export async function readPremium(db: Db, fresh = false): Promise<PremiumData> {
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.data;
  const row = await runInGuild(null, async () => await db.systemSetting.findUnique({ where: { key: PREMIUM_KEY } }));
  const v = (row?.value ?? {}) as Partial<PremiumData>;
  const data = empty();
  for (const [g, s] of Object.entries(v.servers ?? {})) if (/^\d{15,25}$/.test(g) && s && isPremiumTier(s.tier)) data.servers[g] = s;
  for (const [m, t] of Object.entries(v.locked ?? {})) if (isPremiumTier(t)) data.locked[m] = t;
  data.codes = Array.isArray(v.codes) ? v.codes : [];
  data.history = Array.isArray(v.history) ? v.history : [];
  if (v.trial && Number.isInteger(v.trial.days) && isPremiumTier(v.trial.tier)) data.trial = { days: Math.max(0, Math.min(90, v.trial.days)), tier: v.trial.tier };
  data.trials = v.trials && typeof v.trials === 'object' ? v.trials : {};
  data.remind = v.remind !== false;
  data.notified = v.notified && typeof v.notified === 'object' ? v.notified : {};
  cache = { at: Date.now(), data };
  return data;
}

export async function writePremium(db: Db, data: PremiumData) {
  data.history = data.history.slice(-500);
  data.codes = data.codes.slice(-1000);
  const value = data as unknown as Prisma.InputJsonValue;
  await runInGuild(null, async () => await db.systemSetting.upsert({ where: { key: PREMIUM_KEY }, create: { key: PREMIUM_KEY, value }, update: { value } }));
  cache = { at: Date.now(), data };
}

export const invalidatePremium = () => { cache = null; };

/** Module, die auf diesem Server mangels (ausreichendem) Premium gesperrt sind. */
export async function premiumLockedFor(db: Db, guildId: string, now = new Date()): Promise<string[]> {
  const d = await readPremium(db);
  if (!Object.keys(d.locked).length) return [];
  return premiumLockedModules(d.locked, premiumState(d.servers[guildId], now));
}
