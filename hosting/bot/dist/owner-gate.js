"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnerGate = void 0;
const shared_1 = require("@enrp/shared");
/**
 * Sperren & Wartung des Bot-Owners im Bot: Stand alle 30 s von der API, gesperrte Server werden verlassen, Befehle von
 * gesperrten Nutzern/Servern und im Wartungsmodus bekommen nur einen Hinweis. Ist die API nicht erreichbar, gilt der letzte Stand.
 */
class OwnerGate {
    api;
    client;
    state = null;
    constructor(api, client) {
        this.api = api;
        this.client = client;
    }
    async refresh() {
        const s = await this.api.service('GET', '/bot/owner/state').catch(() => null);
        if (!s)
            return;
        this.state = s;
        await this.leaveBlocked();
    }
    /** Gesperrte Server verlassen (auch direkt nach einer Einladung). */
    async leaveBlocked() {
        const c = this.client();
        if (!c || !this.state?.blockedGuilds.length)
            return [];
        const left = [];
        for (const g of [...c.guilds.cache.values()]) {
            if (!this.state.blockedGuilds.includes(g.id))
                continue;
            await g.leave().then(() => { left.push(g.id); console.log(`left blocked server ${g.name}`); }).catch((e) => console.error(`could not leave blocked server ${g.name}: ${e instanceof Error ? e.message : e}`));
        }
        return left;
    }
    /** Hinweis statt Ausführung oder `null`. */
    message(userId, guildId) { return (0, shared_1.ownerGateMessage)(this.state, userId, guildId); }
    start() {
        void this.refresh();
        const t = setInterval(() => void this.refresh(), 30_000);
        t.unref();
        return () => clearInterval(t);
    }
}
exports.OwnerGate = OwnerGate;
//# sourceMappingURL=owner-gate.js.map