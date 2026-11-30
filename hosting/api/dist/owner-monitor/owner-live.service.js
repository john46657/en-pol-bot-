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
const MAX_FEED = 1000;
/** Bot gilt als offline, wenn er sich so lange nicht gemeldet hat. */
exports.BOT_STALE_MS = 90_000;
/**
 * Flüchtige Owner-Daten: Live-Feed aller Nachrichten und Bot-Status. Bewusst nur im Speicher (kein Datenbank-Eintrag) –
 * nach einem Neustart der API ist der Feed leer.
 */
let OwnerLiveService = class OwnerLiveService {
    feed = [];
    seq = 0;
    status = null;
    addMessages(list) {
        for (const m of list)
            this.feed.push({ ...m, seq: ++this.seq });
        if (this.feed.length > MAX_FEED)
            this.feed = this.feed.slice(-MAX_FEED);
    }
    /** Neueste zuerst; `after` = nur neuere als diese Laufnummer. */
    getFeed(q) {
        const list = this.feed.filter((m) => (!q.after || m.seq > q.after) && (!q.guildId || m.guildId === q.guildId));
        return { messages: list.slice(-q.limit).reverse(), lastSeq: this.seq };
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