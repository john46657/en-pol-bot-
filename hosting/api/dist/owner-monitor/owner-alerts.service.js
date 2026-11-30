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
exports.OwnerAlertsService = exports.DEFAULT_ALERTS = void 0;
const common_1 = require("@nestjs/common");
const guild_context_1 = require("../common/guild-context");
const env_1 = require("../config/env");
const prisma_service_1 = require("../prisma/prisma.service");
const discord_rest_1 = require("./discord-rest");
const owner_monitor_service_1 = require("./owner-monitor.service");
exports.DEFAULT_ALERTS = { keywords: [], mentions: true, dm: true, ignoreBots: true };
const KEY = 'owner.alerts';
const MAX = 300;
/** Höchstens so viele Direktnachrichten pro Minute (der Rest erscheint nur im Owner-Bereich). */
const DM_PER_MIN = 6;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * Stichwort-Alarm: neue Nachrichten aus dem Live-Feed werden gegen die Stichwörter (und Erwähnungen des Owners) geprüft.
 * Treffer → Liste im Owner-Bereich (nur im Speicher) und optional Direktnachricht an den Owner. Gespeichert werden nur die Einstellungen.
 */
let OwnerAlertsService = class OwnerAlertsService {
    prisma;
    owner;
    env = (0, env_1.loadEnv)();
    log = new common_1.Logger('OwnerAlerts');
    alerts = [];
    seq = 0;
    cache = null;
    dmTimes = [];
    constructor(prisma, owner) {
        this.prisma = prisma;
        this.owner = owner;
    }
    async settings() {
        if (this.cache)
            return this.cache;
        const v = (await (0, guild_context_1.runInGuild)(null, async () => await this.prisma.systemSetting.findUnique({ where: { key: KEY } })))?.value;
        this.cache = { ...exports.DEFAULT_ALERTS, ...(v ?? {}) };
        return this.cache;
    }
    async save(s) {
        const value = { ...s, keywords: [...new Set(s.keywords.map((k) => k.trim()).filter(Boolean))] };
        await (0, guild_context_1.runInGuild)(null, async () => await this.prisma.systemSetting.upsert({ where: { key: KEY }, create: { key: KEY, value: value }, update: { value: value } }));
        this.cache = value;
        return value;
    }
    /** Grund des Treffers oder `null`. Stichwörter als ganze Wörter, Groß-/Kleinschreibung egal; `*` am Ende = Wortanfang. */
    match(m, s, ownerId) {
        if (ownerId && m.authorId === ownerId)
            return null; // eigene Nachrichten nie
        if (s.ignoreBots && m.bot)
            return null;
        if (s.mentions && ownerId && m.content.includes(`<@${ownerId}>`))
            return 'Erwähnung von dir';
        for (const k of s.keywords) {
            const word = k.endsWith('*') ? `${esc(k.slice(0, -1))}\\p{L}*` : esc(k);
            if (new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'iu').test(m.content))
                return `Stichwort „${k}“`;
        }
        return null;
    }
    async check(list) {
        const s = await this.settings();
        if (!s.keywords.length && !s.mentions)
            return;
        const ownerId = await this.owner.ownerDiscordId();
        for (const m of list) {
            const reason = this.match(m, s, ownerId);
            if (!reason)
                continue;
            this.alerts.push({ seq: ++this.seq, at: new Date().toISOString(), reason, message: m });
            if (this.alerts.length > MAX)
                this.alerts = this.alerts.slice(-MAX);
            if (s.dm && ownerId)
                void this.dm(ownerId, reason, m).catch((e) => this.log.warn(`DM failed: ${e instanceof Error ? e.message : e}`));
        }
    }
    async dm(ownerId, reason, m) {
        const now = Date.now();
        this.dmTimes = this.dmTimes.filter((t) => now - t < 60_000);
        if (this.dmTimes.length >= DM_PER_MIN)
            return;
        this.dmTimes.push(now);
        const token = this.env.DISCORD_TOKEN;
        const ch = await (0, discord_rest_1.discord)(token, 'POST', '/users/@me/channels', { recipient_id: ownerId });
        if (!ch.ok)
            return;
        const { id } = (await ch.json());
        const link = `https://discord.com/channels/${m.guildId}/${m.channelId}/${m.id}`;
        await (0, discord_rest_1.discord)(token, 'POST', `/channels/${id}/messages`, {
            embeds: [{ title: `🔔 ${reason}`, description: (m.content || '(kein Text)').slice(0, 1500), color: 0xf59e0b, author: { name: m.authorName.slice(0, 100) }, fields: [{ name: 'Wo', value: `${m.guildName} · <#${m.channelId}> · [zur Nachricht](${link})` }], timestamp: m.createdAt }],
            allowed_mentions: { parse: [] },
        });
    }
    list(after) { return { alerts: this.alerts.filter((a) => !after || a.seq > after).slice(-200).reverse(), lastSeq: this.seq }; }
    clear() { this.alerts = []; }
};
exports.OwnerAlertsService = OwnerAlertsService;
exports.OwnerAlertsService = OwnerAlertsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, owner_monitor_service_1.OwnerMonitorService])
], OwnerAlertsService);
//# sourceMappingURL=owner-alerts.service.js.map