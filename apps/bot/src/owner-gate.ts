import { ownerGateMessage, type OwnerControlState } from '@enrp/shared';
import type { Api } from './api';

/** Minimale Sicht auf den discord.js-Client (in Tests von Hand gebaut). */
export interface GateClient { guilds: { cache: { values(): Iterable<{ id: string; name: string; leave(): Promise<unknown> }> } } }

/**
 * Sperren & Wartung des Bot-Owners im Bot: Stand alle 30 s von der API, gesperrte Server werden verlassen, Befehle von
 * gesperrten Nutzern/Servern und im Wartungsmodus bekommen nur einen Hinweis. Ist die API nicht erreichbar, gilt der letzte Stand.
 */
export class OwnerGate {
  state: OwnerControlState | null = null;
  constructor(private readonly api: Api, private readonly client: () => GateClient | null) {}

  async refresh() {
    const s = await this.api.service<OwnerControlState>('GET', '/bot/owner/state').catch(() => null);
    if (!s) return;
    this.state = s;
    await this.leaveBlocked();
  }

  /** Gesperrte Server verlassen (auch direkt nach einer Einladung). */
  async leaveBlocked() {
    const c = this.client();
    if (!c || !this.state?.blockedGuilds.length) return [];
    const left: string[] = [];
    for (const g of [...c.guilds.cache.values()]) {
      if (!this.state.blockedGuilds.includes(g.id)) continue;
      await g.leave().then(() => { left.push(g.id); console.log(`left blocked server ${g.name}`); }).catch((e) => console.error(`could not leave blocked server ${g.name}: ${e instanceof Error ? e.message : e}`));
    }
    return left;
  }

  /** Hinweis statt Ausführung oder `null`. */
  message(userId: string, guildId: string | null) { return ownerGateMessage(this.state, userId, guildId); }

  start() {
    void this.refresh();
    const t = setInterval(() => void this.refresh(), 30_000);
    t.unref();
    return () => clearInterval(t);
  }
}
