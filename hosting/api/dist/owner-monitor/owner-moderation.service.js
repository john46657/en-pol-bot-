"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnerModerationService = void 0;
const common_1 = require("@nestjs/common");
const errors_1 = require("../common/errors");
const guild_context_1 = require("../common/guild-context");
const env_1 = require("../config/env");
const discord_service_1 = require("../discord/discord.service");
const discord_rest_1 = require("./discord-rest");
const owner_monitor_service_1 = require("./owner-monitor.service");
const avatarUrl = (u) => (u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128` : null);
const snowflakeDate = (id) => new Date(Number((BigInt(id) >> 22n) + 1420070400000n)).toISOString();
const MAX_TIMEOUT_MIN = 28 * 24 * 60; // Discord: höchstens 28 Tage
/**
 * Owner-Bereich: Nachrichten verwalten und Moderation (Mitglieder, Bans, Rollen, Timeout, Direktnachricht, Server verlassen).
 * Alles direkt über die Discord-API mit dem Bot-Token; Grund (`reason`) landet im Discord-Audit-Log des Servers.
 */
let OwnerModerationService = class OwnerModerationService {
    owner;
    d;
    env = (0, env_1.loadEnv)();
    constructor(owner, d) {
        this.owner = owner;
        this.d = d;
    }
    get token() { return this.env.DISCORD_TOKEN; }
    // ---- Nachrichten ----
    async deleteMessage(channelId, messageId) {
        await this.owner.knownChannel(channelId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'DELETE', `/channels/${channelId}/messages/${messageId}`), 'Nachricht löschen', 'Nachricht gibt es nicht mehr.');
    }
    async pin(channelId, messageId, pinned) {
        await this.owner.knownChannel(channelId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, pinned ? 'PUT' : 'DELETE', `/channels/${channelId}/pins/${messageId}`), pinned ? 'Anpinnen' : 'Lösen', 'Nachricht gibt es nicht mehr.');
    }
    async react(channelId, messageId, emoji, add) {
        await this.owner.knownChannel(channelId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, add ? 'PUT' : 'DELETE', `/channels/${channelId}/messages/${messageId}/reactions/${encodeURIComponent(emoji)}/@me`), 'Reagieren', 'Nachricht gibt es nicht mehr.');
    }
    /** Nur eigene Nachrichten des Bots lassen sich bearbeiten (Discord-Regel). */
    async edit(channelId, messageId, content) {
        await this.owner.knownChannel(channelId);
        const r = await (0, discord_rest_1.discord)(this.token, 'PATCH', `/channels/${channelId}/messages/${messageId}`, { content, allowed_mentions: { parse: ['users', 'roles'] } });
        if (r.status === 403)
            throw new errors_1.AppError('PERMISSION_DENIED', 'Nur Nachrichten des Bots lassen sich bearbeiten.');
        await (0, discord_rest_1.ensureOk)(r, 'Bearbeiten', 'Nachricht gibt es nicht mehr.');
    }
    // ---- Mitglieder ----
    async guild(guildId) {
        const g = (await (0, guild_context_1.runInGuild)(null, async () => await this.d.guilds())).find((x) => x.id === guildId);
        if (!g)
            throw new errors_1.AppError('NOT_FOUND', 'Server nicht gefunden – ist der Bot dort?');
        return g;
    }
    async guildOwnerId(guildId) {
        const r = await (0, discord_rest_1.discord)(this.token, 'GET', `/guilds/${guildId}`);
        return r.ok ? (await r.json()).owner_id ?? null : null;
    }
    mapMember(m, roles, ownerId) {
        const byId = new Map(roles.map((r) => [r.id, r]));
        return {
            id: m.user.id, username: m.user.username, name: m.nick || m.user.global_name || m.user.username, avatar: avatarUrl(m.user), bot: !!m.user.bot,
            joinedAt: m.joined_at, createdAt: snowflakeDate(m.user.id),
            roles: m.roles.map((id) => byId.get(id)).filter((r) => !!r).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name, color: r.color })),
            timeoutUntil: m.communication_disabled_until && Date.parse(m.communication_disabled_until) > Date.now() ? m.communication_disabled_until : null,
            isGuildOwner: m.user.id === ownerId,
        };
    }
    /** Suche nach Name (leer = die ersten 100 Mitglieder; braucht dann den „Server Members“-Intent). */
    async members(guildId, query) {
        const g = await this.guild(guildId);
        const q = query.trim();
        const r = await (0, discord_rest_1.discord)(this.token, 'GET', q ? `/guilds/${guildId}/members/search?query=${encodeURIComponent(q)}&limit=50` : `/guilds/${guildId}/members?limit=100`);
        if (r.status === 403 && !q)
            throw new errors_1.AppError('PERMISSION_DENIED', 'Mitgliederliste geht nur mit dem „Server Members Intent“ (Developer Portal → Bot). Suche nach Namen geht trotzdem.');
        await (0, discord_rest_1.ensureOk)(r, 'Mitglieder laden');
        const ownerId = await this.guildOwnerId(guildId);
        const list = (await r.json()).map((m) => this.mapMember(m, g.roles, ownerId));
        return { members: list, roles: [...g.roles].sort((a, b) => b.position - a.position).filter((x) => x.id !== guildId).map((x) => ({ id: x.id, name: x.name, color: x.color })) };
    }
    async member(guildId, userId) {
        const g = await this.guild(guildId);
        const r = await (0, discord_rest_1.discord)(this.token, 'GET', `/guilds/${guildId}/members/${userId}`);
        if (r.status === 404) {
            const ban = await (0, discord_rest_1.discord)(this.token, 'GET', `/guilds/${guildId}/bans/${userId}`);
            if (ban.ok) {
                const b = (await ban.json());
                return { member: null, banned: { user: { id: b.user.id, name: b.user.global_name || b.user.username, avatar: avatarUrl(b.user) }, reason: b.reason } };
            }
            throw new errors_1.AppError('NOT_FOUND', 'Diese Person ist nicht (mehr) auf dem Server.');
        }
        await (0, discord_rest_1.ensureOk)(r, 'Mitglied laden');
        return { member: this.mapMember((await r.json()), g.roles, await this.guildOwnerId(guildId)), banned: null };
    }
    async guardTarget(guildId, userId) {
        const me = await this.owner.ownerDiscordId();
        if (userId === me)
            throw new errors_1.AppError('VALIDATION_FAILED', 'Das bist du selbst.');
        const bot = await this.owner.botUserId();
        if (bot && userId === bot)
            throw new errors_1.AppError('VALIDATION_FAILED', 'Das ist der Bot selbst.');
        if (userId === (await this.guildOwnerId(guildId)))
            throw new errors_1.AppError('VALIDATION_FAILED', 'Der Besitzer des Servers kann nicht moderiert werden.');
    }
    async kick(guildId, userId, reason) {
        await this.guild(guildId);
        await this.guardTarget(guildId, userId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'DELETE', `/guilds/${guildId}/members/${userId}`, undefined, reason), 'Kicken', 'Diese Person ist nicht (mehr) auf dem Server.');
    }
    async ban(guildId, userId, o) {
        await this.guild(guildId);
        await this.guardTarget(guildId, userId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'PUT', `/guilds/${guildId}/bans/${userId}`, { delete_message_seconds: Math.min(o.deleteHours, 168) * 3600 }, o.reason), 'Bannen');
    }
    async unban(guildId, userId, reason) {
        await this.guild(guildId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'DELETE', `/guilds/${guildId}/bans/${userId}`, undefined, reason), 'Entbannen', 'Diese Person ist nicht gebannt.');
    }
    async bans(guildId) {
        await this.guild(guildId);
        const r = await (0, discord_rest_1.discord)(this.token, 'GET', `/guilds/${guildId}/bans?limit=200`);
        await (0, discord_rest_1.ensureOk)(r, 'Bans laden');
        return (await r.json()).map((b) => ({ id: b.user.id, name: b.user.global_name || b.user.username, username: b.user.username, avatar: avatarUrl(b.user), reason: b.reason }));
    }
    /** Timeout in Minuten (0 = aufheben). */
    async timeout(guildId, userId, minutes, reason) {
        await this.guild(guildId);
        await this.guardTarget(guildId, userId);
        const until = minutes > 0 ? new Date(Date.now() + Math.min(minutes, MAX_TIMEOUT_MIN) * 60_000).toISOString() : null;
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'PATCH', `/guilds/${guildId}/members/${userId}`, { communication_disabled_until: until }, reason), minutes > 0 ? 'Timeout' : 'Timeout aufheben', 'Diese Person ist nicht (mehr) auf dem Server.');
        return { until };
    }
    async role(guildId, userId, roleId, add, reason) {
        const g = await this.guild(guildId);
        if (!g.roles.some((r) => r.id === roleId) || roleId === guildId)
            throw new errors_1.AppError('NOT_FOUND', 'Rolle gibt es auf diesem Server nicht.');
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, add ? 'PUT' : 'DELETE', `/guilds/${guildId}/members/${userId}/roles/${roleId}`, undefined, reason), add ? 'Rolle geben' : 'Rolle nehmen', 'Diese Person ist nicht (mehr) auf dem Server.');
    }
    /** Direktnachricht als Bot. */
    async dm(userId, content) {
        const ch = await (0, discord_rest_1.discord)(this.token, 'POST', '/users/@me/channels', { recipient_id: userId });
        await (0, discord_rest_1.ensureOk)(ch, 'Direktnachricht', 'Person nicht gefunden.');
        const { id } = (await ch.json());
        const r = await (0, discord_rest_1.discord)(this.token, 'POST', `/channels/${id}/messages`, { content, allowed_mentions: { parse: [] } });
        if (r.status === 403)
            throw new errors_1.AppError('PERMISSION_DENIED', 'Die Person nimmt keine Direktnachrichten an (Privatsphäre-Einstellung oder kein gemeinsamer Server).');
        await (0, discord_rest_1.ensureOk)(r, 'Direktnachricht');
    }
    /** Bot verlässt einen Server. */
    async leave(guildId) {
        await this.guild(guildId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'DELETE', `/users/@me/guilds/${guildId}`), 'Server verlassen', 'Der Bot ist nicht (mehr) auf diesem Server.');
    }
};
exports.OwnerModerationService = OwnerModerationService;
exports.OwnerModerationService = OwnerModerationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [owner_monitor_service_1.OwnerMonitorService, discord_service_1.DiscordService])
], OwnerModerationService);
//# sourceMappingURL=owner-moderation.service.js.map