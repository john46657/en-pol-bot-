"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDiscordUserBlocked = exports.isGuildBlocked = exports.invalidateControl = exports.CONTROL_KEY = void 0;
exports.readControl = readControl;
exports.writeControl = writeControl;
const guild_context_1 = require("../common/guild-context");
exports.CONTROL_KEY = 'owner.control';
const TTL = 5_000;
let cache = null;
const entries = (v) => (Array.isArray(v) ? v.filter((e) => !!e && typeof e === 'object' && /^\d{15,25}$/.test(String(e.id))) : []);
/** Sperrliste + Wartungsmodus des Bot-Owners (5 s zwischengespeichert). */
async function readControl(db, fresh = false) {
    if (!fresh && cache && Date.now() - cache.at < TTL)
        return cache.data;
    const row = await (0, guild_context_1.runInGuild)(null, async () => await db.systemSetting.findUnique({ where: { key: exports.CONTROL_KEY } }));
    const v = (row?.value ?? {});
    const data = {
        maintenance: { on: !!v.maintenance?.on, message: String(v.maintenance?.message ?? ''), since: v.maintenance?.since ?? null },
        blockedGuilds: entries(v.blockedGuilds), blockedUsers: entries(v.blockedUsers),
    };
    cache = { at: Date.now(), data };
    return data;
}
async function writeControl(db, data) {
    const value = data;
    await (0, guild_context_1.runInGuild)(null, async () => await db.systemSetting.upsert({ where: { key: exports.CONTROL_KEY }, create: { key: exports.CONTROL_KEY, value }, update: { value } }));
    cache = { at: Date.now(), data };
}
const invalidateControl = () => { cache = null; };
exports.invalidateControl = invalidateControl;
const isGuildBlocked = async (db, guildId) => (await readControl(db)).blockedGuilds.some((e) => e.id === guildId);
exports.isGuildBlocked = isGuildBlocked;
const isDiscordUserBlocked = async (db, discordId) => (await readControl(db)).blockedUsers.some((e) => e.id === discordId);
exports.isDiscordUserBlocked = isDiscordUserBlocked;
//# sourceMappingURL=control-store.js.map