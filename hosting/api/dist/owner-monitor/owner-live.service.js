"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnerLiveService = exports.BOT_STALE_MS = void 0;
const common_1 = require("@nestjs/common");
const log_capture_1 = require("./log-capture");
const MAX_FEED = 1000;
const HOUR = 3_600_000;
/** Bot gilt als offline, wenn er sich so lange nicht gemeldet hat. */
exports.BOT_STALE_MS = 90_000;
/**
 * Flüchtige Owner-Daten: Live-Feed aller Nachrichten und Bot-Status. Bewusst nur im Speicher (kein Datenbank-Eintrag) –
 * nach einem Neustart der API ist der Feed leer.
 */
let OwnerLiveService = class OwnerLiveService {
    logs = new log_capture_1.LogBuffer();
    /** In Tests nicht in stdout eingreifen. */
    onModuleInit() { if (process.env.NODE_ENV !== 'test')
        (0, log_capture_1.captureProcessOutput)(this.logs); }
    feed = [];
    seq = 0;
    status = null;
    /** Statistik je Stunde (letzte 24 h): Stunde → Server → Zähler. Nur Zahlen und Namen, keine Inhalte. */
    hours = new Map();
    startedAt = new Date();
    addMessages(list) {
        for (const m of list) {
            this.feed.push({ ...m, seq: ++this.seq });
            this.count(m);
        }
        if (this.feed.length > MAX_FEED)
            this.feed = this.feed.slice(-MAX_FEED);
    }
    /** Neueste zuerst; `after` = nur neuere als diese Laufnummer. */
    getFeed(q) {
        const list = this.feed.filter((m) => (!q.after || m.seq > q.after) && (!q.guildId || m.guildId === q.guildId));
        return { messages: list.slice(-q.limit).reverse(), lastSeq: this.seq };
    }
    count(m) {
        const h = Math.floor(Date.parse(m.createdAt) / HOUR) * HOUR;
        if (!Number.isFinite(h))
            return;
        let byGuild = this.hours.get(h);
        if (!byGuild) {
            byGuild = new Map();
            this.hours.set(h, byGuild);
        }
        let g = byGuild.get(m.guildId);
        if (!g) {
            g = { total: 0, channels: new Map(), users: new Map() };
            byGuild.set(m.guildId, g);
        }
        g.total++;
        const c = g.channels.get(m.channelId) ?? { name: m.channelName, guildId: m.guildId, guildName: m.guildName, n: 0 };
        c.n++;
        c.name = m.channelName;
        g.channels.set(m.channelId, c);
        const u = g.users.get(m.authorId) ?? { name: m.authorName, avatar: m.authorAvatar, bot: m.bot, n: 0 };
        u.n++;
        u.name = m.authorName;
        u.avatar = m.authorAvatar;
        g.users.set(m.authorId, u);
        const cutoff = Date.now() - 25 * HOUR;
        for (const k of this.hours.keys())
            if (k < cutoff)
                this.hours.delete(k);
    }
    /** Nachrichten je Stunde (24 Balken), aktivste Kanäle und Personen der letzten 24 h – seit dem Start der API. */
    stats(guildId) {
        const now = Math.floor(Date.now() / HOUR) * HOUR;
        const hours = [];
        const channels = new Map();
        const users = new Map();
        for (let i = 23; i >= 0; i--) {
            const h = now - i * HOUR;
            let count = 0;
            for (const [gid, g] of this.hours.get(h) ?? []) {
                if (guildId && gid !== guildId)
                    continue;
                count += g.total;
                for (const [id, c] of g.channels) {
                    const x = channels.get(id) ?? { id, name: c.name, guildId: c.guildId, guildName: c.guildName, count: 0 };
                    x.count += c.n;
                    channels.set(id, x);
                }
                for (const [id, u] of g.users) {
                    const x = users.get(id) ?? { id, name: u.name, avatar: u.avatar, bot: u.bot, count: 0 };
                    x.count += u.n;
                    users.set(id, x);
                }
            }
            hours.push({ hour: new Date(h).toISOString(), count });
        }
        const top = (m) => [...m.values()].sort((a, b) => b.count - a.count).slice(0, 10);
        return { since: this.startedAt.toISOString(), total: hours.reduce((s, h) => s + h.count, 0), hours, topChannels: top(channels), topUsers: top(users) };
    }
    setStatus(report) { this.status = { report, at: new Date() }; }
    getStatus() {
        if (!this.status)
            return { online: false, reportedAt: null, report: null };
        return { online: Date.now() - this.status.at.getTime() < exports.BOT_STALE_MS && this.status.report.ready, reportedAt: this.status.at.toISOString(), report: this.status.report };
    }
};
exports.OwnerLiveService = OwnerLiveService;
exports.OwnerLiveService = OwnerLiveService = __decorate([
    (0, common_1.Injectable)()
], OwnerLiveService);
//# sourceMappingURL=owner-live.service.js.map