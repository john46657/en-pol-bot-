import { PREMIUM_FOOTER, premiumExtraName, type PremiumExtraKey } from '@enrp/shared';
import type { Api } from './api';
import { errorReply, type Reply } from './format';
import type { GuildConfig } from './guild-config';

/**
 * Premium-Extras, die einem Server fehlen – vom System (`/bot/servers/:id/modules` → `premiumBlocked`), 60 s zwischengespeichert.
 * Die Befehlsregistrierung meldet den Stand alle 2 Minuten mit. Ist das System nicht erreichbar, gilt „nichts gesperrt“
 * (lieber einmal zu viel als einen zahlenden Server aussperren).
 */
const TTL = 60_000;
const cache = new Map<string, { at: number; blocked: Set<string> }>();

export function setPremiumBlocked(guildId: string, blocked: readonly string[] | undefined) {
  cache.set(guildId, { at: Date.now(), blocked: new Set(blocked ?? []) });
}
export function forgetPremium(guildId?: string) { if (guildId) cache.delete(guildId); else cache.clear(); }

export async function premiumBlocked(api: Api, guildId: string | null | undefined): Promise<Set<string>> {
  if (!guildId) return new Set();
  const hit = cache.get(guildId);
  if (hit && Date.now() - hit.at < TTL) return hit.blocked;
  try {
    const r = await api.service<{ premiumBlocked?: string[] }>('GET', `/bot/servers/${guildId}/modules`);
    setPremiumBlocked(guildId, r?.premiumBlocked);
  } catch { return hit?.blocked ?? new Set(); }
  return cache.get(guildId)!.blocked;
}

/** Antwort „nur mit Premium“ (oder null, wenn das Extra verfügbar ist). */
export async function requirePremium(api: Api, guildId: string | null | undefined, extra: PremiumExtraKey): Promise<Reply | null> {
  if (!(await premiumBlocked(api, guildId)).has(extra)) return null;
  return errorReply(`**${premiumExtraName(extra)}** gibt es nur mit Premium. Status und Freischalten: \`/premium status\` bzw. \`/premium einloesen\`.`);
}

/** Konfiguration zum ANZEIGEN: ohne Premium-Extra „Eigenes Branding“ gelten Standardname, -logo und -farben (gespeichert bleibt alles). */
export function displayConfig<T extends GuildConfig | null | undefined>(cfg: T, blocked: ReadonlySet<string>): T {
  if (!cfg || !blocked.has('branding')) return cfg;
  return { ...cfg, branding: { ...cfg.branding, serverName: null, displayName: null, logoUrl: null, bannerUrl: null, applyToAll: false }, colors: { ...cfg.colors, primary: '#3b82f6', success: '#22c55e', warning: '#f59e0b', danger: '#ef4444' } } as T;
}

/** Hinweis auf Premium unter einer Antwort (Extra „Ohne Werbe-Hinweis“). Formulare und reine Aktualisierungen bleiben unverändert. */
export function withPremiumFooter(r: Reply, blocked: ReadonlySet<string>): Reply {
  if (!blocked.has('no_footer') || r.modal) return r;
  if (r.embeds?.length) {
    const embeds = [...r.embeds];
    const last = embeds[embeds.length - 1]!;
    if (last.footer?.includes(PREMIUM_FOOTER)) return r;
    embeds[embeds.length - 1] = { ...last, footer: last.footer ? `${last.footer} · ${PREMIUM_FOOTER}`.slice(0, 2048) : PREMIUM_FOOTER };
    return { ...r, embeds };
  }
  if (r.content && !r.content.includes(PREMIUM_FOOTER) && r.content.length < 1900) return { ...r, content: `${r.content}\n-# ${PREMIUM_FOOTER}` };
  return r;
}
