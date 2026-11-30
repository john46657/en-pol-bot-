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
exports.OwnerBotController = exports.OwnerMonitorController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const zod_1 = require("zod");
const decorators_1 = require("../authz/decorators");
const guild_context_1 = require("../common/guild-context");
const zod_pipe_1 = require("../common/zod.pipe");
const prisma_service_1 = require("../prisma/prisma.service");
const owner_live_service_1 = require("./owner-live.service");
const owner_monitor_service_1 = require("./owner-monitor.service");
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
/** Owner-Bereich: alle Kanäle, Live-Feed, Server, Bot. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Bot-Owner ist. */
let OwnerMonitorController = class OwnerMonitorController {
    s;
    live;
    prisma;
    constructor(s, live, prisma) {
        this.s = s;
        this.live = live;
        this.prisma = prisma;
    }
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
exports.OwnerMonitorController = OwnerMonitorController = __decorate([
    (0, swagger_1.ApiTags)('owner'),
    (0, common_1.Controller)('owner'),
    __metadata("design:paramtypes", [owner_monitor_service_1.OwnerMonitorService, owner_live_service_1.OwnerLiveService, prisma_service_1.PrismaService])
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
/** Dienst-Endpunkte des Bots für den Owner-Bereich (Header `Authorization: Bot <BOT_API_TOKEN>`). */
let OwnerBotController = class OwnerBotController {
    live;
    constructor(live) {
        this.live = live;
    }
    feed(b) { this.live.addMessages(b.messages); }
    status(b) { this.live.setStatus(b); }
};
exports.OwnerBotController = OwnerBotController;
__decorate([
    (0, decorators_1.BotService)(),
    (0, common_1.Put)('feed'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, common_1.Body)((0, zod_pipe_1.zodBody)(feedBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [void 0]),
    __metadata("design:returntype", void 0)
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
exports.OwnerBotController = OwnerBotController = __decorate([
    (0, swagger_1.ApiTags)('bot'),
    (0, common_1.Controller)('bot/owner'),
    __metadata("design:paramtypes", [owner_live_service_1.OwnerLiveService])
], OwnerBotController);
//# sourceMappingURL=owner-monitor.controller.js.map