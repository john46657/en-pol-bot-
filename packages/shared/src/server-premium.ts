import { MODULES, type ModuleDef } from './modules';

/**
 * Server-Premium: der Bot-Owner vergibt Premium je Discord-Server (Stufe, Ablaufdatum) und legt fest, welche Module nur mit
 * Premium laufen. Ohne Sperre bleibt alles frei – Premium schränkt nie von selbst etwas ein.
 */
export const PREMIUM_TIERS = ['premium', 'premium_plus'] as const;
export type PremiumTier = (typeof PREMIUM_TIERS)[number];
export const PREMIUM_TIER_LABEL: Record<PremiumTier, string> = { premium: 'Premium', premium_plus: 'Premium+' };
export const isPremiumTier = (t: unknown): t is PremiumTier => typeof t === 'string' && (PREMIUM_TIERS as readonly string[]).includes(t);
/** 0 = kein Premium, 1 = Premium, 2 = Premium+. */
export const premiumRank = (t: PremiumTier | null | undefined) => (t ? PREMIUM_TIERS.indexOf(t) + 1 : 0);

export interface PremiumGrant {
  tier: PremiumTier;
  /** Beginn der laufenden Premium-Zeit (ISO) */
  since: string;
  /** Ende (ISO) oder `null` = unbegrenzt */
  expiresAt: string | null;
  note: string | null;
  /** owner = vom Owner vergeben, code = per Code eingelöst, trial = Testphase */
  source: 'owner' | 'code' | 'trial';
}

export interface PremiumState { active: boolean; tier: PremiumTier | null; expiresAt: string | null; daysLeft: number | null; expired: boolean }

const DAY = 86_400_000;

/** Wirksamer Premium-Stand eines Servers zum Zeitpunkt `now`. Abgelaufen = kein Premium (der Eintrag bleibt für den Verlauf). */
export function premiumState(grant: PremiumGrant | null | undefined, now = new Date()): PremiumState {
  if (!grant) return { active: false, tier: null, expiresAt: null, daysLeft: null, expired: false };
  const end = grant.expiresAt ? new Date(grant.expiresAt).getTime() : null;
  if (end !== null && end <= now.getTime()) return { active: false, tier: null, expiresAt: grant.expiresAt, daysLeft: 0, expired: true };
  return { active: true, tier: grant.tier, expiresAt: grant.expiresAt, daysLeft: end === null ? null : Math.ceil((end - now.getTime()) / DAY), expired: false };
}

/**
 * Neues Ende nach einer Verlängerung um `days` Tage: ab dem bisherigen Ende, wenn es noch in der Zukunft liegt, sonst ab jetzt.
 * `days = null` → unbegrenzt. Bisher unbegrenzt bleibt unbegrenzt.
 */
export function extendPremium(currentEnd: string | null | undefined, days: number | null, now = new Date(), wasActive = true): string | null {
  if (days === null) return null;
  if (wasActive && currentEnd === null) return null;
  const base = currentEnd && new Date(currentEnd).getTime() > now.getTime() ? new Date(currentEnd).getTime() : now.getTime();
  return new Date(base + days * DAY).toISOString();
}

/** Module, die gesperrt werden können (Systemmodule nie). */
export const LOCKABLE_MODULES: readonly ModuleDef[] = (MODULES as readonly ModuleDef[]).filter((m) => !m.system);

/** Module, die auf einem Server mit diesem Premium-Stand gesperrt sind (Stufe zu niedrig). */
export function premiumLockedModules(locked: Record<string, PremiumTier>, state: PremiumState): string[] {
  const rank = state.active ? premiumRank(state.tier) : 0;
  return Object.entries(locked).filter(([key, tier]) => LOCKABLE_MODULES.some((m) => m.key === key) && premiumRank(tier) > rank).map(([key]) => key);
}

/** Gutschein-Code normalisieren (Groß, ohne Leer-/Bindestriche), z. B. „prem-ab12 …“ → „PREMAB12…“. */
export const normalizePremiumCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Lesbare Dauer: „unbegrenzt“, „30 Tage“, „1 Tag“. */
export const premiumDaysLabel = (days: number | null) => (days === null ? 'unbegrenzt' : days === 1 ? '1 Tag' : `${days} Tage`);

/** Erinnerungsstufe für den Ablauf: 7 Tage vorher, 1 Tag vorher, abgelaufen – oder keine. */
export type PremiumReminder = 'd7' | 'd1' | 'expired';
export function premiumReminderStage(state: PremiumState): PremiumReminder | null {
  if (state.expired) return 'expired';
  if (!state.active || state.daysLeft === null) return null;
  if (state.daysLeft <= 1) return 'd1';
  if (state.daysLeft <= 7) return 'd7';
  return null;
}
export const PREMIUM_REMINDER_LABEL: Record<PremiumReminder, string> = { d7: 'läuft in höchstens 7 Tagen ab', d1: 'läuft in höchstens 1 Tag ab', expired: 'ist abgelaufen' };

/** Sperren & Wartung des Bot-Owners, wie sie der Bot abruft. */
export interface OwnerControlState { ownerId: string | null; maintenance: { on: boolean; message: string }; blockedGuilds: string[]; blockedUsers: string[] }

/**
 * Antwort des Bots statt der Ausführung (gesperrt oder Wartung) – `null` = normal weiter.
 * Der Bot-Owner ist von allem ausgenommen.
 */
export function ownerGateMessage(s: OwnerControlState | null, userId: string, guildId: string | null): string | null {
  if (!s || (s.ownerId && userId === s.ownerId)) return null;
  if (s.blockedUsers.includes(userId)) return '⛔ Du bist für diesen Bot gesperrt.';
  if (guildId && s.blockedGuilds.includes(guildId)) return '⛔ Dieser Server ist für diesen Bot gesperrt.';
  if (s.maintenance.on) return `🛠️ ${s.maintenance.message || 'Der Bot wird gerade gewartet. Bitte versuche es später noch einmal.'}`;
  return null;
}
