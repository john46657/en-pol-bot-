import { Injectable, OnModuleInit } from '@nestjs/common';
import { captureProcessOutput, LogBuffer } from './log-capture';

/** Nachricht im Live-Feed (vom Bot gemeldet, nur im Speicher). */
export interface FeedMessage {
  seq: number; id: string; guildId: string; guildName: string; channelId: string; channelName: string;
  authorId: string; authorName: string; authorAvatar: string | null; bot: boolean;
  content: string; attachments: number; embeds: number; createdAt: string;
}
export type FeedInput = Omit<FeedMessage, 'seq'>;
/** Laufzeitstatus, den der Bot regelmäßig meldet. */
export interface BotStatusReport {
  ready: boolean; tag: string | null; id: string | null; avatar: string | null; wsPing: number; uptimeSec: number; guilds: number;
  intents: { content: boolean; members: boolean; presences: boolean };
  presence: { status: string; activity: string; text: string | null; url: string | null } | null;
  memoryMb: number; node: string; standalone: boolean;
}

const MAX_FEED = 1000;
const HOUR = 3_600_000;
/** Bot gilt als offline, wenn er sich so lange nicht gemeldet hat. */
export const BOT_STALE_MS = 90_000;

/**
 * Flüchtige Owner-Daten: Live-Feed aller Nachrichten und Bot-Status. Bewusst nur im Speicher (kein Datenbank-Eintrag) –
 * nach einem Neustart der API ist der Feed leer.
 */
@Injectable()
export class OwnerLiveService implements OnModuleInit {
  readonly logs = new LogBuffer();
  /** In Tests nicht in stdout eingreifen. */
  onModuleInit() { if (process.env.NODE_ENV !== 'test') captureProcessOutput(this.logs); }
  private feed: FeedMessage[] = [];
  private seq = 0;
  private status: { report: BotStatusReport; at: Date } | null = null;
  /** Statistik je Stunde (letzte 24 h): Stunde → Server → Zähler. Nur Zahlen und Namen, keine Inhalte. */
  private hours = new Map<number, Map<string, { total: number; channels: Map<string, { name: string; guildId: string; guildName: string; n: number }>; users: Map<string, { name: string; avatar: string | null; bot: boolean; n: number }> }>>();
  private readonly startedAt = new Date();

  addMessages(list: FeedInput[]) {
    for (const m of list) { this.feed.push({ ...m, seq: ++this.seq }); this.count(m); }
    if (this.feed.length > MAX_FEED) this.feed = this.feed.slice(-MAX_FEED);
  }
  /** Neueste zuerst; `after` = nur neuere als diese Laufnummer. */
  getFeed(q: { after?: number; guildId?: string; limit: number }) {
    const list = this.feed.filter((m) => (!q.after || m.seq > q.after) && (!q.guildId || m.guildId === q.guildId));
    return { messages: list.slice(-q.limit).reverse(), lastSeq: this.seq };
  }
  private count(m: FeedInput) {
    const h = Math.floor(Date.parse(m.createdAt) / HOUR) * HOUR;
    if (!Number.isFinite(h)) return;
    let byGuild = this.hours.get(h);
    if (!byGuild) { byGuild = new Map(); this.hours.set(h, byGuild); }
    let g = byGuild.get(m.guildId);
    if (!g) { g = { total: 0, channels: new Map(), users: new Map() }; byGuild.set(m.guildId, g); }
    g.total++;
    const c = g.channels.get(m.channelId) ?? { name: m.channelName, guildId: m.guildId, guildName: m.guildName, n: 0 }; c.n++; c.name = m.channelName; g.channels.set(m.channelId, c);
    const u = g.users.get(m.authorId) ?? { name: m.authorName, avatar: m.authorAvatar, bot: m.bot, n: 0 }; u.n++; u.name = m.authorName; u.avatar = m.authorAvatar; g.users.set(m.authorId, u);
    const cutoff = Date.now() - 25 * HOUR;
    for (const k of this.hours.keys()) if (k < cutoff) this.hours.delete(k);
  }

  /** Nachrichten je Stunde (24 Balken), aktivste Kanäle und Personen der letzten 24 h – seit dem Start der API. */
  stats(guildId?: string) {
    const now = Math.floor(Date.now() / HOUR) * HOUR;
    const hours: { hour: string; count: number }[] = [];
    const channels = new Map<string, { id: string; name: string; guildId: string; guildName: string; count: number }>();
    const users = new Map<string, { id: string; name: string; avatar: string | null; bot: boolean; count: number }>();
    for (let i = 23; i >= 0; i--) {
      const h = now - i * HOUR;
      let count = 0;
      for (const [gid, g] of this.hours.get(h) ?? []) {
        if (guildId && gid !== guildId) continue;
        count += g.total;
        for (const [id, c] of g.channels) { const x = channels.get(id) ?? { id, name: c.name, guildId: c.guildId, guildName: c.guildName, count: 0 }; x.count += c.n; channels.set(id, x); }
        for (const [id, u] of g.users) { const x = users.get(id) ?? { id, name: u.name, avatar: u.avatar, bot: u.bot, count: 0 }; x.count += u.n; users.set(id, x); }
      }
      hours.push({ hour: new Date(h).toISOString(), count });
    }
    const top = <T extends { count: number }>(m: Map<string, T>) => [...m.values()].sort((a, b) => b.count - a.count).slice(0, 10);
    return { since: this.startedAt.toISOString(), total: hours.reduce((s, h) => s + h.count, 0), hours, topChannels: top(channels), topUsers: top(users) };
  }

  setStatus(report: BotStatusReport) { this.status = { report, at: new Date() }; }
  getStatus() {
    if (!this.status) return { online: false, reportedAt: null, report: null };
    return { online: Date.now() - this.status.at.getTime() < BOT_STALE_MS && this.status.report.ready, reportedAt: this.status.at.toISOString(), report: this.status.report };
  }
}
