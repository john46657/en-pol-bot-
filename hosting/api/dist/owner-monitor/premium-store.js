"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.invalidatePremium = exports.PREMIUM_KEY = void 0;
exports.readPremium = readPremium;
exports.writePremium = writePremium;
exports.premiumLockedFor = premiumLockedFor;
const shared_1 = require("@enrp/shared");
const guild_context_1 = require("../common/guild-context");
exports.PREMIUM_KEY = 'owner.premium';
const TTL = 5_000;
let cache = null;
const empty = () => ({ servers: {}, locked: {}, codes: [], history: [], trial: { days: 0, tier: 'premium' }, trials: {}, remind: true, notified: {} });
/** Gespeicherten Stand lesen (5 s zwischengespeichert; ungültige Teile werden verworfen statt zu werfen). */
async function readPremium(db, fresh = false) {
    if (!fresh && cache && Date.now() - cache.at < TTL)
        return cache.data;
    const row = await (0, guild_context_1.runInGuild)(null, async () => await db.systemSetting.findUnique({ where: { key: exports.PREMIUM_KEY } }));
    const v = (row?.value ?? {});
    const data = empty();
    for (const [g, s] of Object.entries(v.servers ?? {}))
        if (/^\d{15,25}$/.test(g) && s && (0, shared_1.isPremiumTier)(s.tier))
            data.servers[g] = s;
    for (const [m, t] of Object.entries(v.locked ?? {}))
        if ((0, shared_1.isPremiumTier)(t))
            data.locked[m] = t;
    data.codes = Array.isArray(v.codes) ? v.codes : [];
    data.history = Array.isArray(v.history) ? v.history : [];
    if (v.trial && Number.isInteger(v.trial.days) && (0, shared_1.isPremiumTier)(v.trial.tier))
        data.trial = { days: Math.max(0, Math.min(90, v.trial.days)), tier: v.trial.tier };
    data.trials = v.trials && typeof v.trials === 'object' ? v.trials : {};
    data.remind = v.remind !== false;
    data.notified = v.notified && typeof v.notified === 'object' ? v.notified : {};
    cache = { at: Date.now(), data };
    return data;
}
async function writePremium(db, data) {
    data.history = data.history.slice(-500);
    data.codes = data.codes.slice(-1000);
    const value = data;
    await (0, guild_context_1.runInGuild)(null, async () => await db.systemSetting.upsert({ where: { key: exports.PREMIUM_KEY }, create: { key: exports.PREMIUM_KEY, value }, update: { value } }));
    cache = { at: Date.now(), data };
}
const invalidatePremium = () => { cache = null; };
exports.invalidatePremium = invalidatePremium;
/** Module, die auf diesem Server mangels (ausreichendem) Premium gesperrt sind. */
async function premiumLockedFor(db, guildId, now = new Date()) {
    const d = await readPremium(db);
    if (!Object.keys(d.locked).length)
        return [];
    return (0, shared_1.premiumLockedModules)(d.locked, (0, shared_1.premiumState)(d.servers[guildId], now));
}
//# sourceMappingURL=premium-store.js.map