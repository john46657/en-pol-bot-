"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setPremiumBlocked = setPremiumBlocked;
exports.forgetPremium = forgetPremium;
exports.premiumBlocked = premiumBlocked;
exports.requirePremium = requirePremium;
exports.displayConfig = displayConfig;
exports.withPremiumFooter = withPremiumFooter;
const shared_1 = require("@enrp/shared");
const format_1 = require("./format");
/**
 * Premium-Extras, die einem Server fehlen – vom System (`/bot/servers/:id/modules` → `premiumBlocked`), 60 s zwischengespeichert.
 * Die Befehlsregistrierung meldet den Stand alle 2 Minuten mit. Ist das System nicht erreichbar, gilt „nichts gesperrt“
 * (lieber einmal zu viel als einen zahlenden Server aussperren).
 */
const TTL = 60_000;
const cache = new Map();
function setPremiumBlocked(guildId, blocked) {
    cache.set(guildId, { at: Date.now(), blocked: new Set(blocked ?? []) });
}
function forgetPremium(guildId) { if (guildId)
    cache.delete(guildId);
else
    cache.clear(); }
async function premiumBlocked(api, guildId) {
    if (!guildId)
        return new Set();
    const hit = cache.get(guildId);
    if (hit && Date.now() - hit.at < TTL)
        return hit.blocked;
    try {
        const r = await api.service('GET', `/bot/servers/${guildId}/modules`);
        setPremiumBlocked(guildId, r?.premiumBlocked);
    }
    catch {
        return hit?.blocked ?? new Set();
    }
    return cache.get(guildId).blocked;
}
/** Antwort „nur mit Premium“ (oder null, wenn das Extra verfügbar ist). */
async function requirePremium(api, guildId, extra) {
    if (!(await premiumBlocked(api, guildId)).has(extra))
        return null;
    return (0, format_1.errorReply)(`**${(0, shared_1.premiumExtraName)(extra)}** gibt es nur mit Premium. Status und Freischalten: \`/premium status\` bzw. \`/premium einloesen\`.`);
}
/** Konfiguration zum ANZEIGEN: ohne Premium-Extra „Eigenes Branding“ gelten Standardname, -logo und -farben (gespeichert bleibt alles). */
function displayConfig(cfg, blocked) {
    if (!cfg || !blocked.has('branding'))
        return cfg;
    return { ...cfg, branding: { ...cfg.branding, serverName: null, displayName: null, logoUrl: null, bannerUrl: null, applyToAll: false }, colors: { ...cfg.colors, primary: '#3b82f6', success: '#22c55e', warning: '#f59e0b', danger: '#ef4444' } };
}
/** Hinweis auf Premium unter einer Antwort (Extra „Ohne Werbe-Hinweis“). Formulare und reine Aktualisierungen bleiben unverändert. */
function withPremiumFooter(r, blocked) {
    if (!blocked.has('no_footer') || r.modal)
        return r;
    if (r.embeds?.length) {
        const embeds = [...r.embeds];
        const last = embeds[embeds.length - 1];
        if (last.footer?.includes(shared_1.PREMIUM_FOOTER))
            return r;
        embeds[embeds.length - 1] = { ...last, footer: last.footer ? `${last.footer} · ${shared_1.PREMIUM_FOOTER}`.slice(0, 2048) : shared_1.PREMIUM_FOOTER };
        return { ...r, embeds };
    }
    if (r.content && !r.content.includes(shared_1.PREMIUM_FOOTER) && r.content.length < 1900)
        return { ...r, content: `${r.content}\n-# ${shared_1.PREMIUM_FOOTER}` };
    return r;
}
//# sourceMappingURL=premium-state.js.map