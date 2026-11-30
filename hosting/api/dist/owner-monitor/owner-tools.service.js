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
exports.OwnerToolsService = void 0;
const common_1 = require("@nestjs/common");
const errors_1 = require("../common/errors");
const env_1 = require("../config/env");
const discord_rest_1 = require("./discord-rest");
const owner_monitor_service_1 = require("./owner-monitor.service");
/** Discord-Kanaltypen, die angelegt werden können. */
const TYPE = { text: 0, voice: 2, category: 4, announcement: 5, stage: 13, forum: 15 };
const TYPE_NAME = { 0: 'text', 2: 'voice', 4: 'category', 5: 'announcement', 13: 'stage', 15: 'forum' };
const DAY = 86_400_000;
/** Discord löscht per Sammel-Löschen nur Nachrichten, die jünger als 14 Tage sind. */
const BULK_MAX_AGE = 14 * DAY - 60_000;
const snowflakeTime = (id) => Number((BigInt(id) >> 22n) + 1420070400000n);
/**
 * Owner-Bereich: Server-Struktur (Kanäle, Rollen), Senden (Embeds an mehrere Kanäle), Verlauf durchsuchen und aufräumen.
 * Alles direkt über die Discord-API mit dem Bot-Token, nur auf Servern/Kanälen des Bots.
 */
let OwnerToolsService = class OwnerToolsService {
    owner;
    env = (0, env_1.loadEnv)();
    constructor(owner) {
        this.owner = owner;
    }
    get token() { return this.env.DISCORD_TOKEN; }
    // ---- Struktur ----
    async structure(guildId) {
        await this.owner.knownGuild(guildId);
        const [cr, rr] = await Promise.all([(0, discord_rest_1.discord)(this.token, 'GET', `/guilds/${guildId}/channels`), (0, discord_rest_1.discord)(this.token, 'GET', `/guilds/${guildId}/roles`)]);
        await (0, discord_rest_1.ensureOk)(cr, 'Kanäle laden');
        await (0, discord_rest_1.ensureOk)(rr, 'Rollen laden');
        const channels = (await cr.json())
            .filter((c) => c.type in TYPE_NAME)
            .map((c) => ({ id: c.id, name: c.name, kind: TYPE_NAME[c.type], parentId: c.parent_id, position: c.position, topic: c.topic ?? null, slowmode: c.rate_limit_per_user ?? 0, nsfw: !!c.nsfw }));
        const roles = (await rr.json())
            .filter((r) => r.id !== guildId).sort((a, b) => b.position - a.position)
            .map((r) => ({ id: r.id, name: r.name, color: r.color, position: r.position, hoist: r.hoist, mentionable: r.mentionable, managed: r.managed }));
        return { channels, roles };
    }
    async createChannel(guildId, b) {
        await this.owner.knownGuild(guildId);
        const r = await (0, discord_rest_1.discord)(this.token, 'POST', `/guilds/${guildId}/channels`, {
            name: b.name, type: TYPE[b.kind], ...(b.kind !== 'category' && b.parentId ? { parent_id: b.parentId } : {}),
            ...(b.topic && (b.kind === 'text' || b.kind === 'announcement' || b.kind === 'forum') ? { topic: b.topic } : {}),
            ...(b.slowmode && b.kind === 'text' ? { rate_limit_per_user: b.slowmode } : {}),
        }, 'Owner-Bereich');
        await (0, discord_rest_1.ensureOk)(r, 'Kanal anlegen');
        const c = (await r.json());
        return { id: c.id, name: c.name };
    }
    async channelOf(guildId, channelId) {
        await this.owner.knownGuild(guildId);
        const r = await (0, discord_rest_1.discord)(this.token, 'GET', `/channels/${channelId}`);
        await (0, discord_rest_1.ensureOk)(r, 'Kanal laden', 'Kanal gibt es nicht mehr.');
        const c = (await r.json());
        if (c.guild_id !== guildId)
            throw new errors_1.AppError('NOT_FOUND', 'Kanal gehört nicht zu diesem Server.');
    }
    async updateChannel(guildId, channelId, b) {
        await this.channelOf(guildId, channelId);
        const body = { ...(b.name !== undefined ? { name: b.name } : {}), ...(b.topic !== undefined ? { topic: b.topic } : {}), ...(b.slowmode !== undefined ? { rate_limit_per_user: b.slowmode } : {}), ...(b.parentId !== undefined ? { parent_id: b.parentId } : {}), ...(b.nsfw !== undefined ? { nsfw: b.nsfw } : {}) };
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'PATCH', `/channels/${channelId}`, body, 'Owner-Bereich'), 'Kanal ändern', 'Kanal gibt es nicht mehr.');
    }
    async deleteChannel(guildId, channelId) {
        await this.channelOf(guildId, channelId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'DELETE', `/channels/${channelId}`, undefined, 'Owner-Bereich'), 'Kanal löschen', 'Kanal gibt es nicht mehr.');
    }
    async roleOf(guildId, roleId) {
        const g = await this.owner.knownGuild(guildId);
        if (roleId === g.id)
            throw new errors_1.AppError('VALIDATION_FAILED', '@everyone lässt sich hier nicht ändern.');
    }
    async createRole(guildId, b) {
        await this.owner.knownGuild(guildId);
        const r = await (0, discord_rest_1.discord)(this.token, 'POST', `/guilds/${guildId}/roles`, { name: b.name, color: b.color ?? 0, hoist: !!b.hoist, mentionable: !!b.mentionable, permissions: '0' }, 'Owner-Bereich');
        await (0, discord_rest_1.ensureOk)(r, 'Rolle anlegen');
        const role = (await r.json());
        return { id: role.id, name: role.name };
    }
    async updateRole(guildId, roleId, b) {
        await this.roleOf(guildId, roleId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'PATCH', `/guilds/${guildId}/roles/${roleId}`, b, 'Owner-Bereich'), 'Rolle ändern', 'Rolle gibt es nicht mehr.');
    }
    async deleteRole(guildId, roleId) {
        await this.roleOf(guildId, roleId);
        await (0, discord_rest_1.ensureOk)(await (0, discord_rest_1.discord)(this.token, 'DELETE', `/guilds/${guildId}/roles/${roleId}`, undefined, 'Owner-Bereich'), 'Rolle löschen', 'Rolle gibt es nicht mehr.');
    }
    // ---- Senden (Embeds / Ankündigungen) ----
    /** Dieselbe Nachricht in mehrere Kanäle; Ergebnis je Kanal (ein Fehler hält die anderen nicht auf). */
    async broadcast(b) {
        const e = b.embed;
        const embed = e && (e.title || e.description || e.image) ? {
            ...(e.title ? { title: e.title } : {}), ...(e.description ? { description: e.description } : {}), ...(e.url ? { url: e.url } : {}),
            ...(e.color != null ? { color: e.color } : {}), ...(e.image ? { image: { url: e.image } } : {}), ...(e.thumbnail ? { thumbnail: { url: e.thumbnail } } : {}),
            ...(e.footer ? { footer: { text: e.footer } } : {}), ...(e.author ? { author: { name: e.author } } : {}), ...(e.timestamp ? { timestamp: new Date().toISOString() } : {}),
        } : null;
        if (!b.content?.trim() && !embed)
            throw new errors_1.AppError('VALIDATION_FAILED', 'Text oder Embed (Titel, Beschreibung oder Bild) fehlt.');
        const body = { ...(b.content?.trim() ? { content: b.content } : {}), ...(embed ? { embeds: [embed] } : {}), allowed_mentions: { parse: b.allowEveryone ? ['users', 'roles', 'everyone'] : ['users', 'roles'] } };
        const results = [];
        for (const id of [...new Set(b.channelIds)]) {
            let name = id;
            try {
                name = (await this.owner.knownChannel(id)).channel.name;
                const r = await (0, discord_rest_1.discord)(this.token, 'POST', `/channels/${id}/messages`, body);
                await (0, discord_rest_1.ensureOk)(r, `Senden in #${name}`, 'Kanal gibt es nicht mehr.');
                results.push({ channelId: id, name, ok: true, messageId: (await r.json()).id });
            }
            catch (err) {
                results.push({ channelId: id, name, ok: false, error: err instanceof Error ? err.message : 'Fehler' });
            }
        }
        return { sent: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok).length, results };
    }
    // ---- Verlauf durchsuchen & aufräumen ----
    /** Durchsucht die letzten `depth` Nachrichten (Discord bietet Bots keine Suche) nach Text und/oder Person. */
    async search(channelId, q) {
        const all = await this.owner.scan(channelId, q.depth);
        const text = q.text?.trim().toLowerCase();
        const author = q.author?.trim().toLowerCase();
        const matches = all.filter((m) => (!text || m.content.toLowerCase().includes(text) || m.embeds.some((e) => `${e.title ?? ''} ${e.description ?? ''}`.toLowerCase().includes(text)))
            && (!author || m.author.id === author || m.author.name.toLowerCase().includes(author) || m.author.username.toLowerCase().includes(author))
            && (!q.hasAttachment || m.attachments.length > 0));
        const oldest = all.at(-1)?.createdAt ?? null;
        return { scanned: all.length, oldest, matches: matches.slice(0, 500) };
    }
    /**
     * Ausgewählte Nachrichten löschen: jüngere als 14 Tage gesammelt (bis 100 je Aufruf), ältere einzeln (höchstens 50,
     * Discord bremst Einzel-Löschungen stark).
     */
    async purge(channelId, ids) {
        await this.owner.knownChannel(channelId);
        const unique = [...new Set(ids)];
        const now = Date.now();
        const fresh = unique.filter((id) => now - snowflakeTime(id) < BULK_MAX_AGE);
        const old = unique.filter((id) => now - snowflakeTime(id) >= BULK_MAX_AGE);
        let deleted = 0;
        const errors = [];
        for (let i = 0; i < fresh.length; i += 100) {
            const chunk = fresh.slice(i, i + 100);
            const r = chunk.length === 1
                ? await (0, discord_rest_1.discord)(this.token, 'DELETE', `/channels/${channelId}/messages/${chunk[0]}`, undefined, 'Owner-Bereich: Aufräumen')
                : await (0, discord_rest_1.discord)(this.token, 'POST', `/channels/${channelId}/messages/bulk-delete`, { messages: chunk }, 'Owner-Bereich: Aufräumen');
            try {
                await (0, discord_rest_1.ensureOk)(r, 'Löschen', 'Nachrichten gibt es nicht mehr.');
                deleted += chunk.length;
            }
            catch (e) {
                errors.push(e instanceof Error ? e.message : 'Fehler');
            }
        }
        const oldDo = old.slice(0, 50);
        for (const id of oldDo) {
            const r = await (0, discord_rest_1.discord)(this.token, 'DELETE', `/channels/${channelId}/messages/${id}`, undefined, 'Owner-Bereich: Aufräumen');
            if (r.ok || r.status === 404)
                deleted++;
            else if (r.status === 429) {
                errors.push('Discord bremst – ältere Nachrichten bitte in Etappen löschen.');
                break;
            }
            else {
                try {
                    await (0, discord_rest_1.ensureOk)(r, 'Löschen');
                }
                catch (e) {
                    errors.push(e instanceof Error ? e.message : 'Fehler');
                    break;
                }
            }
        }
        return { deleted, skipped: unique.length - deleted, errors: [...new Set(errors)] };
    }
};
exports.OwnerToolsService = OwnerToolsService;
exports.OwnerToolsService = OwnerToolsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [owner_monitor_service_1.OwnerMonitorService])
], OwnerToolsService);
//# sourceMappingURL=owner-tools.service.js.map