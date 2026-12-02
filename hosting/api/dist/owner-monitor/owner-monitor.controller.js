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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PremiumController = exports.OwnerBotController = exports.OwnerMonitorController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const zod_1 = require("zod");
const decorators_1 = require("../authz/decorators");
const guild_context_1 = require("../common/guild-context");
const zod_pipe_1 = require("../common/zod.pipe");
const errors_1 = require("../common/errors");
const prisma_service_1 = require("../prisma/prisma.service");
const owner_live_service_1 = require("./owner-live.service");
const owner_monitor_service_1 = require("./owner-monitor.service");
const owner_moderation_service_1 = require("./owner-moderation.service");
const owner_tools_service_1 = require("./owner-tools.service");
const owner_alerts_service_1 = require("./owner-alerts.service");
const owner_premium_service_1 = require("./owner-premium.service");
const owner_control_service_1 = require("./owner-control.service");
const shared_1 = require("@enrp/shared");
const sf = zod_1.z.string().regex(/^\d{15,25}$/);
const msgQ = zod_1.z.object({ before: sf.optional(), after: sf.optional(), limit: zod_1.z.coerce.number().int().min(1).max(100).default(50) });
const sendBody = zod_1.z.object({ content: zod_1.z.string().trim().min(1, 'Nachricht ist leer.').max(2000, 'Höchstens 2000 Zeichen.'), replyTo: sf.optional(), allowEveryone: zod_1.z.boolean().optional() });
const feedQ = zod_1.z.object({ after: zod_1.z.coerce.number().int().min(0).optional(), guildId: sf.optional(), limit: zod_1.z.coerce.number().int().min(1).max(500).default(200) });
const presenceBody = zod_1.z.object({
    status: zod_1.z.enum(['online', 'idle', 'dnd', 'invisible']),
    activity: zod_1.z.enum(['keine', 'spielt', 'streamt', 'hoert', 'schaut', 'benutzerdefiniert', 'wettkampf']),
    text: zod_1.z.string().trim().max(128).nullable(),
    url: zod_1.z.string().trim().url().max(300).regex(/^https:\/\/(www\.)?(twitch\.tv|youtube\.com)\//, 'Streamen geht nur mit einem Twitch- oder YouTube-Link.').nullable(),
}).refine((p) => p.activity === 'keine' || !!p.text, { message: 'Text für die Aktivität fehlt.', path: ['text'] })
    .refine((p) => p.activity !== 'streamt' || !!p.url, { message: 'Für „Streamt“ wird ein Twitch- oder YouTube-Link gebraucht.', path: ['url'] });
const reason = zod_1.z.string().trim().max(400).optional();
const content = zod_1.z.string().trim().min(1, 'Nachricht ist leer.').max(2000, 'Höchstens 2000 Zeichen.');
const pinBody = zod_1.z.object({ pinned: zod_1.z.boolean() });
const reactBody = zod_1.z.object({ emoji: zod_1.z.string().min(1).max(100).refine((e) => /^[^\s/]{1,20}$/u.test(e) || /^\w{1,32}:\d{15,25}$/.test(e), 'Ungültiges Emoji.'), add: zod_1.z.boolean() });
const editBody = zod_1.z.object({ content });
const membersQ = zod_1.z.object({ q: zod_1.z.string().max(100).default('') });
const reasonBody = zod_1.z.object({ reason });
const banBody = zod_1.z.object({ reason, deleteHours: zod_1.z.number().int().min(0).max(168).default(0) });
const timeoutBody = zod_1.z.object({ minutes: zod_1.z.number().int().min(0).max(40_320), reason });
const dmBody = zod_1.z.object({ content });
const leaveBody = zod_1.z.object({ confirmName: zod_1.z.string().max(100) });
const name = zod_1.z.string().trim().min(1, 'Name fehlt.').max(100);
const color = zod_1.z.number().int().min(0).max(0xffffff);
const createChannelBody = zod_1.z.object({ name, kind: zod_1.z.enum(['text', 'voice', 'category', 'announcement', 'stage', 'forum']), parentId: sf.nullable().optional(), topic: zod_1.z.string().max(1024).nullable().optional(), slowmode: zod_1.z.number().int().min(0).max(21_600).optional() });
const updateChannelBody = zod_1.z.object({ name: name.optional(), topic: zod_1.z.string().max(1024).nullable().optional(), slowmode: zod_1.z.number().int().min(0).max(21_600).optional(), parentId: sf.nullable().optional(), nsfw: zod_1.z.boolean().optional() });
const roleBody = zod_1.z.object({ name, color: color.optional(), hoist: zod_1.z.boolean().optional(), mentionable: zod_1.z.boolean().optional() });
const updateRoleBody = roleBody.partial();
const httpsUrl = zod_1.z.string().trim().url().max(500).regex(/^https:\/\//, 'Nur https-Links.');
const broadcastBody = zod_1.z.object({
    channelIds: zod_1.z.array(sf).min(1, 'Mindestens einen Kanal wählen.').max(25, 'Höchstens 25 Kanäle auf einmal.'),
    content: zod_1.z.string().max(2000).optional(),
    embed: zod_1.z.object({ title: zod_1.z.string().max(256).optional(), description: zod_1.z.string().max(4000).optional(), url: httpsUrl.optional(), color: color.optional(), image: httpsUrl.optional(), thumbnail: httpsUrl.optional(), footer: zod_1.z.string().max(2048).optional(), author: zod_1.z.string().max(256).optional(), timestamp: zod_1.z.boolean().optional() }).nullable().optional(),
    allowEveryone: zod_1.z.boolean().optional(),
});
const searchQ = zod_1.z.object({ text: zod_1.z.string().max(200).optional(), author: zod_1.z.string().max(100).optional(), depth: zod_1.z.coerce.number().int().min(100).max(2000).default(500), hasAttachment: zod_1.z.enum(['0', '1']).optional() });
const purgeBody = zod_1.z.object({ ids: zod_1.z.array(sf).min(1).max(500) });
const alertsBody = zod_1.z.object({ keywords: zod_1.z.array(zod_1.z.string().trim().min(2, 'Stichwort zu kurz (mind. 2 Zeichen).').max(50)).max(50), mentions: zod_1.z.boolean(), dm: zod_1.z.boolean(), ignoreBots: zod_1.z.boolean() });
const alertsQ = zod_1.z.object({ after: zod_1.z.coerce.number().int().min(0).optional() });
const statsQ = zod_1.z.object({ guildId: sf.optional() });
const tier = zod_1.z.enum(shared_1.PREMIUM_TIERS);
const days = zod_1.z.number().int().min(1, 'Mindestens 1 Tag.').max(3650, 'Höchstens 10 Jahre.').nullable();
const note = zod_1.z.string().trim().max(300).nullable().optional();
const premiumBulkBody = zod_1.z.object({ guildIds: zod_1.z.array(sf).min(1, 'Mindestens einen Server wählen.').max(200), action: zod_1.z.enum(['grant', 'extend', 'revoke']), tier: tier.optional(), days, note })
    .refine((b) => b.action !== 'grant' || !!b.tier, { message: 'Stufe fehlt.', path: ['tier'] });
const premiumModulesBody = zod_1.z.object({ locked: zod_1.z.record(zod_1.z.string().max(40), tier) });
const premiumCodesBody = zod_1.z.object({ tier, days, count: zod_1.z.number().int().min(1).max(50).default(1), note });
const bannerBody = zod_1.z.object({ text: zod_1.z.string().trim().min(1, 'Text fehlt.').max(300, 'Höchstens 300 Zeichen.'), level: zod_1.z.enum(['info', 'warning', 'danger']), until: zod_1.z.string().datetime().nullable() });
const premiumSettingsBody = zod_1.z.object({ trial: zod_1.z.object({ days: zod_1.z.number().int().min(0).max(90), tier }), remind: zod_1.z.boolean() });
const maintenanceBody = zod_1.z.object({ on: zod_1.z.boolean(), message: zod_1.z.string().trim().max(300).default('') });
const blockBody = zod_1.z.object({ kind: zod_1.z.enum(['guild', 'user']), id: sf, reason: zod_1.z.string().trim().max(300).nullable().optional(), name: zod_1.z.string().trim().max(100).nullable().optional() });
const blockKind = zod_1.z.enum(['guild', 'user']);
const redeemBody = zod_1.z.object({ code: zod_1.z.string().trim().min(8, 'Code zu kurz.').max(40) });
const logsQ = zod_1.z.object({ after: zod_1.z.coerce.number().int().min(0).optional(), source: zod_1.z.enum(['api', 'bot']).optional(), level: zod_1.z.enum(['error', 'warn']).optional(), limit: zod_1.z.coerce.number().int().min(1).max(2000).default(500) });
/** Owner-Bereich: alle Kanäle, Live-Feed, Server, Bot. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Bot-Owner ist. */
let OwnerMonitorController = class OwnerMonitorController {
    s;
    live;
    prisma;
    mod;
    tools;
    alerts;
    premium;
    control;
    constructor(s, live, prisma, mod, tools, alerts, premium, control) {
        this.s = s;
        this.live = live;
        this.prisma = prisma;
        this.mod = mod;
        this.tools = tools;
        this.alerts = alerts;
        this.premium = premium;
        this.control = control;
    }
    owner(a) { return this.s.assertOwner(a.userId); }
    /** Darf ich die Owner-Seite sehen? (Menüpunkt nur dann einblenden) */
    async me(a) { return { owner: await this.s.isOwner(a.userId) }; }
    async channels(a) {
        await this.s.assertOwner(a.userId);
        return this.s.channels();
    }
    async messages(a, id, q) {
        await this.s.assertOwner(a.userId);
        // bewusst kein Audit-Eintrag: das Audit-Log sehen auch andere (audit.view)
        return this.s.messages(id, q);
    }
    /** Als Bot schreiben. */
    async send(a, id, b) {
        await this.s.assertOwner(a.userId);
        return this.s.send(id, b);
    }
    /** Live-Feed aller Kanäle (meldet der Bot; nur im Speicher). */
    async feed(a, q) {
        await this.s.assertOwner(a.userId);
        return this.live.getFeed(q);
    }
    async servers(a) {
        await this.s.assertOwner(a.userId);
        return this.s.servers();
    }
    async bot(a) {
        await this.s.assertOwner(a.userId);
        return this.live.getStatus();
    }
    /** Status/Aktivität des Bots setzen (führt der Bot über die Auftragsschlange aus, bleibt nach Neustarts erhalten). */
    async presence(a, b) {
        await this.s.assertOwner(a.userId);
        await (0, guild_context_1.runInGuild)(null, async () => await this.prisma.discordOutbox.create({ data: { type: 'bot.owner.presence', channelKey: 'announcements', payload: { ...b, url: b.activity === 'streamt' ? b.url : null } } }));
        return { queued: true };
    }
    /** Bot neu starten (beendet sich; das Hosting-Startskript startet ihn nach ~10 s neu). */
    async restart(a) {
        await this.s.assertOwner(a.userId);
        await (0, guild_context_1.runInGuild)(null, async () => await this.prisma.discordOutbox.create({ data: { type: 'bot.owner.restart', channelKey: 'announcements', payload: {} } }));
        return { queued: true };
    }
    // ---- Nachrichten verwalten ----
    async deleteMessage(a, id, mid) { await this.owner(a); await this.mod.deleteMessage(id, mid); }
    async pin(a, id, mid, b) { await this.owner(a); await this.mod.pin(id, mid, b.pinned); }
    async react(a, id, mid, b) { await this.owner(a); await this.mod.react(id, mid, b.emoji, b.add); }
    async edit(a, id, mid, b) { await this.owner(a); await this.mod.edit(id, mid, b.content); }
    // ---- Mitglieder & Moderation ----
    async members(a, gid, q) { await this.owner(a); return this.mod.members(gid, q.q); }
    async member(a, gid, uid) { await this.owner(a); return this.mod.member(gid, uid); }
    async kick(a, gid, uid, b) { await this.owner(a); await this.mod.kick(gid, uid, b.reason); }
    async ban(a, gid, uid, b) { await this.owner(a); await this.mod.ban(gid, uid, b); }
    async timeout(a, gid, uid, b) { await this.owner(a); return this.mod.timeout(gid, uid, b.minutes, b.reason); }
    async addRole(a, gid, uid, rid) { await this.owner(a); await this.mod.role(gid, uid, rid, true); }
    async removeRole(a, gid, uid, rid) { await this.owner(a); await this.mod.role(gid, uid, rid, false); }
    async bans(a, gid) { await this.owner(a); return this.mod.bans(gid); }
    async unban(a, gid, uid) { await this.owner(a); await this.mod.unban(gid, uid); }
    async dm(a, uid, b) { await this.owner(a); await this.mod.dm(uid, b.content); }
    /** Bot verlässt den Server – nur mit exakt eingetipptem Servernamen. */
    async leave(a, gid, b) {
        await this.owner(a);
        const g = (await this.s.channels()).guilds.find((x) => x.id === gid);
        if (!g)
            throw new errors_1.AppError('NOT_FOUND', 'Server nicht gefunden.');
        if (b.confirmName.trim() !== g.name.trim())
            throw new errors_1.AppError('VALIDATION_FAILED', 'Zur Bestätigung genau den Servernamen eintippen.');
        await this.mod.leave(gid);
    }
    // ---- Struktur: Kanäle & Rollen ----
    async structure(a, gid) { await this.owner(a); return this.tools.structure(gid); }
    async createChannel(a, gid, b) { await this.owner(a); return this.tools.createChannel(gid, b); }
    async updateChannel(a, gid, cid, b) { await this.owner(a); await this.tools.updateChannel(gid, cid, b); }
    async deleteChannel(a, gid, cid) { await this.owner(a); await this.tools.deleteChannel(gid, cid); }
    async createRole(a, gid, b) { await this.owner(a); return this.tools.createRole(gid, b); }
    async updateRole(a, gid, rid, b) { await this.owner(a); await this.tools.updateRole(gid, rid, b); }
    async deleteRole(a, gid, rid) { await this.owner(a); await this.tools.deleteRole(gid, rid); }
    // ---- Senden ----
    async broadcast(a, b) { await this.owner(a); return this.tools.broadcast(b); }
    // ---- Verlauf durchsuchen & aufräumen ----
    async search(a, id, q) { await this.owner(a); return this.tools.search(id, { ...q, hasAttachment: q.hasAttachment === '1' }); }
    async purge(a, id, b) { await this.owner(a); return this.tools.purge(id, b.ids); }
    // ---- Alarme ----
    async alertList(a, q) { await this.owner(a); return this.alerts.list(q.after); }
    async alertClear(a) { await this.owner(a); this.alerts.clear(); }
    async alertSettings(a) { await this.owner(a); return this.alerts.settings(); }
    async alertSave(a, b) { await this.owner(a); return this.alerts.save(b); }
    // ---- Statistik & Konsole ----
    async stats(a, q) { await this.owner(a); return this.live.stats(q.guildId); }
    async logs(a, q) { await this.owner(a); return this.live.logs.get(q); }
    // ───────── Premium ─────────
    async premiumOverview(a) { await this.owner(a); return this.premium.overview(); }
    /** Premium vergeben / verlängern / entziehen – für einen oder viele Server auf einmal. */
    async premiumBulk(a, b) { await this.owner(a); return this.premium.bulk(b); }
    /** Module, die nur mit Premium laufen. */
    async premiumModules(a, b) { await this.owner(a); return this.premium.setLocked(b.locked); }
    async premiumCodes(a, b) { await this.owner(a); return this.premium.createCodes(b); }
    async premiumDeleteCode(a, id) { await this.owner(a); await this.premium.deleteCode(id); }
    /** Testphase und Ablauf-Erinnerungen. */
    async premiumSettings(a, b) { await this.owner(a); return this.premium.setSettings(b); }
    /** Erinnerungen jetzt prüfen und senden (sonst stündlich). */
    async premiumRemind(a) { await this.owner(a); return { sent: await this.premium.remindTick() }; }
    // ───────── Sperren & Wartung ─────────
    async controlState(a) { await this.owner(a); return this.control.get(); }
    async maintenance(a, b) { await this.owner(a); return this.control.setMaintenance(b.on, b.message); }
    async block(a, b) { await this.owner(a); return this.control.block(b.kind, b.id, b.reason ?? null, b.name ?? null); }
    async unblock(a, kind, id) { await this.owner(a); return this.control.unblock(kind, id); }
    /** Mitteilung oben in allen Dashboards (z. B. Wartung). */
    async setBanner(a, b) { await this.owner(a); return this.premium.setBanner(b); }
    async clearBanner(a) { await this.owner(a); return this.premium.setBanner(null); }
};
exports.OwnerMonitorController = OwnerMonitorController;
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('channels'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "channels", null);
__decorate([
    (0, common_1.Get)('channels/:id/messages'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Query)((0, zod_pipe_1.zodBody)(msgQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "messages", null);
__decorate([
    (0, common_1.Post)('channels/:id/messages'),
    (0, common_1.HttpCode)(201),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    (0, throttler_1.Throttle)({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 30, ttl: 60_000 } }),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(sendBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "send", null);
__decorate([
    (0, common_1.Get)('feed'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Query)((0, zod_pipe_1.zodBody)(feedQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "feed", null);
__decorate([
    (0, common_1.Get)('servers'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "servers", null);
__decorate([
    (0, common_1.Get)('bot'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "bot", null);
__decorate([
    (0, common_1.Put)('bot/presence'),
    (0, common_1.HttpCode)(202),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(presenceBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "presence", null);
__decorate([
    (0, common_1.Post)('bot/restart'),
    (0, common_1.HttpCode)(202),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "restart", null);
__decorate([
    (0, common_1.Delete)('channels/:id/messages/:mid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('mid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "deleteMessage", null);
__decorate([
    (0, common_1.Put)('channels/:id/messages/:mid/pin'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('mid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(pinBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "pin", null);
__decorate([
    (0, common_1.Put)('channels/:id/messages/:mid/reactions'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('mid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(reactBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "react", null);
__decorate([
    (0, common_1.Patch)('channels/:id/messages/:mid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('mid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(editBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "edit", null);
__decorate([
    (0, common_1.Get)('guilds/:gid/members'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Query)((0, zod_pipe_1.zodBody)(membersQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "members", null);
__decorate([
    (0, common_1.Get)('guilds/:gid/members/:uid'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "member", null);
__decorate([
    (0, common_1.Post)('guilds/:gid/members/:uid/kick'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(reasonBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "kick", null);
__decorate([
    (0, common_1.Post)('guilds/:gid/members/:uid/ban'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(banBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "ban", null);
__decorate([
    (0, common_1.Post)('guilds/:gid/members/:uid/timeout'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(timeoutBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "timeout", null);
__decorate([
    (0, common_1.Put)('guilds/:gid/members/:uid/roles/:rid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Param)('rid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "addRole", null);
__decorate([
    (0, common_1.Delete)('guilds/:gid/members/:uid/roles/:rid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Param)('rid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "removeRole", null);
__decorate([
    (0, common_1.Get)('guilds/:gid/bans'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "bans", null);
__decorate([
    (0, common_1.Delete)('guilds/:gid/bans/:uid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "unban", null);
__decorate([
    (0, common_1.Post)('users/:uid/dm'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    (0, throttler_1.Throttle)({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 20, ttl: 60_000 } }),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('uid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(dmBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "dm", null);
__decorate([
    (0, common_1.Delete)('guilds/:gid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(leaveBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "leave", null);
__decorate([
    (0, common_1.Get)('guilds/:gid/structure'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "structure", null);
__decorate([
    (0, common_1.Post)('guilds/:gid/channels'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(createChannelBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "createChannel", null);
__decorate([
    (0, common_1.Patch)('guilds/:gid/channels/:cid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('cid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(updateChannelBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "updateChannel", null);
__decorate([
    (0, common_1.Delete)('guilds/:gid/channels/:cid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('cid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "deleteChannel", null);
__decorate([
    (0, common_1.Post)('guilds/:gid/roles'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(roleBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "createRole", null);
__decorate([
    (0, common_1.Patch)('guilds/:gid/roles/:rid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('rid', (0, zod_pipe_1.zodBody)(sf))),
    __param(3, (0, common_1.Body)((0, zod_pipe_1.zodBody)(updateRoleBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "updateRole", null);
__decorate([
    (0, common_1.Delete)('guilds/:gid/roles/:rid'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('gid', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Param)('rid', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "deleteRole", null);
__decorate([
    (0, common_1.Post)('broadcast'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    (0, throttler_1.Throttle)({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 10, ttl: 60_000 } }),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(broadcastBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "broadcast", null);
__decorate([
    (0, common_1.Get)('channels/:id/search'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Query)((0, zod_pipe_1.zodBody)(searchQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "search", null);
__decorate([
    (0, common_1.Post)('channels/:id/purge'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(purgeBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "purge", null);
__decorate([
    (0, common_1.Get)('alerts'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Query)((0, zod_pipe_1.zodBody)(alertsQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "alertList", null);
__decorate([
    (0, common_1.Delete)('alerts'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "alertClear", null);
__decorate([
    (0, common_1.Get)('alerts/settings'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "alertSettings", null);
__decorate([
    (0, common_1.Put)('alerts/settings'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(alertsBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "alertSave", null);
__decorate([
    (0, common_1.Get)('stats'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Query)((0, zod_pipe_1.zodBody)(statsQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "stats", null);
__decorate([
    (0, common_1.Get)('logs'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Query)((0, zod_pipe_1.zodBody)(logsQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "logs", null);
__decorate([
    (0, common_1.Get)('premium'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumOverview", null);
__decorate([
    (0, common_1.Put)('premium/servers'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(premiumBulkBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumBulk", null);
__decorate([
    (0, common_1.Put)('premium/modules'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(premiumModulesBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumModules", null);
__decorate([
    (0, common_1.Post)('premium/codes'),
    (0, common_1.HttpCode)(201),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(premiumCodesBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumCodes", null);
__decorate([
    (0, common_1.Delete)('premium/codes/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(zod_1.z.string().uuid()))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumDeleteCode", null);
__decorate([
    (0, common_1.Put)('premium/settings'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(premiumSettingsBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumSettings", null);
__decorate([
    (0, common_1.Post)('premium/remind'),
    (0, common_1.HttpCode)(200),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "premiumRemind", null);
__decorate([
    (0, common_1.Get)('control'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "controlState", null);
__decorate([
    (0, common_1.Put)('control/maintenance'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(maintenanceBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "maintenance", null);
__decorate([
    (0, common_1.Post)('control/blocks'),
    (0, common_1.HttpCode)(201),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(blockBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "block", null);
__decorate([
    (0, common_1.Delete)('control/blocks/:kind/:id'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('kind', (0, zod_pipe_1.zodBody)(blockKind))),
    __param(2, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "unblock", null);
__decorate([
    (0, common_1.Put)('banner'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(bannerBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "setBanner", null);
__decorate([
    (0, common_1.Delete)('banner'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "clearBanner", null);
exports.OwnerMonitorController = OwnerMonitorController = __decorate([
    (0, swagger_1.ApiTags)('owner'),
    (0, common_1.Controller)('owner'),
    __metadata("design:paramtypes", [owner_monitor_service_1.OwnerMonitorService, owner_live_service_1.OwnerLiveService, prisma_service_1.PrismaService, owner_moderation_service_1.OwnerModerationService, owner_tools_service_1.OwnerToolsService, owner_alerts_service_1.OwnerAlertsService, owner_premium_service_1.OwnerPremiumService, owner_control_service_1.OwnerControlService])
], OwnerMonitorController);
const snippet = zod_1.z.string().max(4000).transform((t) => t.slice(0, 2000));
const feedBody = zod_1.z.object({ messages: zod_1.z.array(zod_1.z.object({
        id: sf, guildId: sf, guildName: zod_1.z.string().max(100), channelId: sf, channelName: zod_1.z.string().max(100),
        authorId: sf, authorName: zod_1.z.string().max(100), authorAvatar: zod_1.z.string().url().max(300).nullable().catch(null), bot: zod_1.z.boolean(),
        content: snippet, attachments: zod_1.z.number().int().min(0).max(100), embeds: zod_1.z.number().int().min(0).max(100), createdAt: zod_1.z.string().datetime(),
    })).max(200) });
const statusBody = zod_1.z.object({
    ready: zod_1.z.boolean(), tag: zod_1.z.string().max(100).nullable(), id: sf.nullable(), avatar: zod_1.z.string().url().max(300).nullable().catch(null),
    wsPing: zod_1.z.number().int().catch(-1), uptimeSec: zod_1.z.number().int().min(0), guilds: zod_1.z.number().int().min(0),
    intents: zod_1.z.object({ content: zod_1.z.boolean(), members: zod_1.z.boolean(), presences: zod_1.z.boolean() }),
    presence: zod_1.z.object({ status: zod_1.z.string().max(20), activity: zod_1.z.string().max(30), text: zod_1.z.string().max(128).nullable(), url: zod_1.z.string().max(300).nullable() }).nullable().catch(null),
    memoryMb: zod_1.z.number().min(0), node: zod_1.z.string().max(30), standalone: zod_1.z.boolean().catch(false),
});
const botLogsBody = zod_1.z.object({ lines: zod_1.z.array(zod_1.z.object({ at: zod_1.z.string().datetime(), level: zod_1.z.enum(['error', 'warn', 'info']), text: zod_1.z.string().max(4000) })).max(500) });
/** Dienst-Endpunkte des Bots für den Owner-Bereich (Header `Authorization: Bot <BOT_API_TOKEN>`). */
let OwnerBotController = class OwnerBotController {
    live;
    alerts;
    control;
    constructor(live, alerts, control) {
        this.live = live;
        this.alerts = alerts;
        this.control = control;
    }
    /** Sperren & Wartung (fragt der Bot alle 30 s ab). */
    state() { return this.control.botState(); }
    async feed(b) { this.live.addMessages(b.messages); await this.alerts.check(b.messages).catch(() => undefined); }
    status(b) { this.live.setStatus(b); }
    /** Log-Zeilen des Bots für die Owner-Konsole (werden hier noch einmal geschwärzt). */
    logs(b) { for (const l of b.lines)
        this.live.logs.add('bot', l.text, l.level, l.at); }
};
exports.OwnerBotController = OwnerBotController;
__decorate([
    (0, decorators_1.BotService)(),
    (0, common_1.Get)('state'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OwnerBotController.prototype, "state", null);
__decorate([
    (0, decorators_1.BotService)(),
    (0, common_1.Put)('feed'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, common_1.Body)((0, zod_pipe_1.zodBody)(feedBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [void 0]),
    __metadata("design:returntype", Promise)
], OwnerBotController.prototype, "feed", null);
__decorate([
    (0, decorators_1.BotService)(),
    (0, common_1.Put)('status'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, common_1.Body)((0, zod_pipe_1.zodBody)(statusBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [void 0]),
    __metadata("design:returntype", void 0)
], OwnerBotController.prototype, "status", null);
__decorate([
    (0, decorators_1.BotService)(),
    (0, common_1.Put)('logs'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, common_1.Body)((0, zod_pipe_1.zodBody)(botLogsBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [void 0]),
    __metadata("design:returntype", void 0)
], OwnerBotController.prototype, "logs", null);
exports.OwnerBotController = OwnerBotController = __decorate([
    (0, swagger_1.ApiTags)('bot'),
    (0, common_1.Controller)('bot/owner'),
    __metadata("design:paramtypes", [owner_live_service_1.OwnerLiveService, owner_alerts_service_1.OwnerAlertsService, owner_control_service_1.OwnerControlService])
], OwnerBotController);
/** Premium-Stand des gewählten Servers (Dashboard + `/premium`), Code einlösen, Mitteilung des Owners. */
let PremiumController = class PremiumController {
    premium;
    constructor(premium) {
        this.premium = premium;
    }
    status() { return this.premium.status(); }
    trial(a) { return this.premium.startTrial(a); }
    async banner() { return { banner: await this.premium.banner() }; }
    redeem(a, b) { return this.premium.redeem(a, b.code); }
};
exports.PremiumController = PremiumController;
__decorate([
    (0, common_1.Get)('status'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PremiumController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('trial'),
    (0, common_1.HttpCode)(200),
    (0, decorators_1.RequirePermission)('modules.manage'),
    (0, throttler_1.Throttle)({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 5, ttl: 60_000 } }),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PremiumController.prototype, "trial", null);
__decorate([
    (0, common_1.Get)('banner'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], PremiumController.prototype, "banner", null);
__decorate([
    (0, common_1.Post)('redeem'),
    (0, common_1.HttpCode)(200),
    (0, decorators_1.RequirePermission)('modules.manage'),
    (0, throttler_1.Throttle)({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 10, ttl: 60_000 } }),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(redeemBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", void 0)
], PremiumController.prototype, "redeem", null);
exports.PremiumController = PremiumController = __decorate([
    (0, swagger_1.ApiTags)('premium'),
    (0, common_1.Controller)('premium'),
    __metadata("design:paramtypes", [owner_premium_service_1.OwnerPremiumService])
], PremiumController);
//# sourceMappingURL=owner-monitor.controller.js.map