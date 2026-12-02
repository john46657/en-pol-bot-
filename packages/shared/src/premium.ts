import { MODULES, type ModuleDef } from './modules';

/**
 * Premium-Abo je Discord-Server.
 *
 * - Der Bot-Owner legt fest, WELCHE Module Premium brauchen (`PremiumConfig.modules`) und ob die Sperre überhaupt gilt
 *   (`enabled`). Standard: aus – bestehende Server verlieren durch das Update nichts.
 * - Premium bekommt ein Server vom Owner direkt (Laufzeit in Tagen oder dauerhaft) oder durch Einlösen eines Codes.
 * - Ohne aktives Premium gelten Premium-Module auf diesem Server als abgeschaltet (Dashboard, API, Discord-Befehle) –
 *   die Daten bleiben erhalten und sind nach dem Verlängern sofort wieder da.
 */
export interface PremiumConfig {
  /** Sperre aktiv? Aus = alle Module frei, Premium ist nur ein Abzeichen. */
  enabled: boolean;
  /** Module, die nur mit Premium nutzbar sind (keine Systemmodule). */
  modules: string[];
  /** Hinweis für Server ohne Premium, z. B. „Premium bekommst du bei …“ (optional). */
  info: string | null;
  /** Link zum Erwerb/Anfragen (https, optional). */
  link: string | null;
  /** Tage vor Ablauf, ab denen das Dashboard des Servers auf das baldige Ende hinweist (0 = nie). */
  remindDays: number;
}

export const DEFAULT_PREMIUM_CONFIG: PremiumConfig = { enabled: false, modules: [], info: null, link: null, remindDays: 7 };
export const PREMIUM_INFO_MAX = 500;
/** Höchstlaufzeit einer Vergabe/eines Codes. */
export const PREMIUM_MAX_DAYS = 3650;
/** Höchstens so viele Codes auf einmal erzeugen. */
export const PREMIUM_MAX_CODES_PER_BATCH = 50;

/** Module, die der Owner als Premium markieren kann (alle außer System- und global ausgeschalteten Modulen). */
export const PREMIUM_ELIGIBLE_MODULES: readonly string[] = (MODULES as readonly ModuleDef[]).filter((m) => !m.system && !m.off).map((m) => m.key);

/** Konfiguration aus der Datenbank lesen – Unbekanntes wird verworfen, Fehlendes mit Standardwerten ergänzt. */
export function parsePremiumConfig(raw: unknown): PremiumConfig {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const modules = Array.isArray(o.modules) ? [...new Set(o.modules.filter((m): m is string => typeof m === 'string' && PREMIUM_ELIGIBLE_MODULES.includes(m)))] : [];
  const text = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
  const link = text(o.link, 300);
  const remind = typeof o.remindDays === 'number' && Number.isInteger(o.remindDays) ? Math.min(Math.max(o.remindDays, 0), 60) : DEFAULT_PREMIUM_CONFIG.remindDays;
  return { enabled: o.enabled === true, modules, info: text(o.info, PREMIUM_INFO_MAX), link: link && /^https:\/\//.test(link) ? link : null, remindDays: remind };
}

/** Premium-Stand eines Servers (`null` = nie Premium gehabt). `expiresAt: null` = dauerhaft. */
export interface PremiumGrant { expiresAt: Date | string | null }

export function isPremiumActive(grant: PremiumGrant | null | undefined, now: Date = new Date()): boolean {
  if (!grant) return false;
  if (grant.expiresAt === null) return true;
  return new Date(grant.expiresAt).getTime() > now.getTime();
}

/** Module, die auf einem Server wegen fehlendem Premium gesperrt sind. */
export function premiumLockedModules(config: PremiumConfig, grant: PremiumGrant | null | undefined, now: Date = new Date()): string[] {
  if (!config.enabled || isPremiumActive(grant, now)) return [];
  return config.modules.filter((m) => PREMIUM_ELIGIBLE_MODULES.includes(m));
}

const DAY = 86_400_000;

/**
 * Neues Ablaufdatum nach Vergabe/Einlösen. Läuft Premium noch, wird ab dem bisherigen Ende verlängert, sonst ab jetzt.
 * `days: null` = dauerhaft. Ist der Server bereits dauerhaft Premium, gibt es nichts zu verlängern (Fehlertext).
 */
export function extendPremium(current: PremiumGrant | null | undefined, days: number | null, now: Date = new Date()): { expiresAt: Date | null } | { error: string } {
  if (current && current.expiresAt === null) return { error: 'Dieser Server hat bereits dauerhaft Premium.' };
  if (days === null) return { expiresAt: null };
  if (!Number.isInteger(days) || days < 1 || days > PREMIUM_MAX_DAYS) return { error: `Laufzeit muss 1–${PREMIUM_MAX_DAYS} Tage sein.` };
  const base = current && isPremiumActive(current, now) ? new Date(current.expiresAt!).getTime() : now.getTime();
  return { expiresAt: new Date(base + days * DAY) };
}

/** Verbleibende ganze Tage (aufgerundet); `null` = dauerhaft, 0 = abgelaufen. */
export function premiumDaysLeft(grant: PremiumGrant | null | undefined, now: Date = new Date()): number | null {
  if (!grant) return 0;
  if (grant.expiresAt === null) return null;
  return Math.max(0, Math.ceil((new Date(grant.expiresAt).getTime() - now.getTime()) / DAY));
}

// ───────────── Codes ─────────────

/** Ohne leicht verwechselbare Zeichen (0/O, 1/I/L). */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_RE = /^PREM-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;

/** Neuer Code `PREM-XXXX-XXXX-XXXX` (≈ 59 Bit Zufall). `random` liefert gleichverteilte Bytes (crypto). */
export function generatePremiumCode(random: (n: number) => Uint8Array): string {
  const out: string[] = [];
  // Ablehnungsverfahren gegen Modulo-Verzerrung (31 Zeichen)
  while (out.length < 12) {
    for (const b of random(16)) {
      if (b >= 248) continue;
      out.push(CODE_ALPHABET[b % CODE_ALPHABET.length]!);
      if (out.length === 12) break;
    }
  }
  return `PREM-${out.slice(0, 4).join('')}-${out.slice(4, 8).join('')}-${out.slice(8).join('')}`;
}

/** Eingabe vereinheitlichen: Groß, ohne Leerzeichen, Bindestriche ergänzt. Ungültig → null. */
export function normalizePremiumCode(raw: string): string | null {
  let s = String(raw ?? '').toUpperCase().replace(/[\s_–—-]+/g, '');
  if (s.startsWith('PREM')) s = s.slice(4);
  if (s.length !== 12) return null;
  const code = `PREM-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
  return CODE_RE.test(code) ? code : null;
}

/** Anzeige eines gespeicherten Codes (nur die letzten 4 Zeichen sind bekannt). */
export const maskPremiumCode = (last4: string) => `PREM-••••-••••-${last4}`;

/** Text für eine Laufzeit. */
export const premiumDurationText = (days: number | null) => (days === null ? 'dauerhaft' : days === 1 ? '1 Tag' : `${days} Tage`);
