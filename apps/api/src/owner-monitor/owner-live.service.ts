import { Injectable } from '@nestjs/common';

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
/** Bot gilt als offline, wenn er sich so lange nicht gemeldet hat. */
export const BOT_STALE_MS = 90_000;

/**
 * Flüchtige Owner-Daten: Live-Feed aller Nachrichten und Bot-Status. Bewusst nur im Speicher (kein Datenbank-Eintrag) –
 * nach einem Neustart der API ist der Feed leer.
 */
@Injectable()
export class OwnerLiveService {
  private feed: FeedMessage[] = [];
  private seq = 0;
  private status: { report: BotStatusReport; at: Date } | null = null;

  addMessages(list: FeedInput[]) {
    for (const m of list) this.feed.push({ ...m, seq: ++this.seq });
    if (this.feed.length > MAX_FEED) this.feed = this.feed.slice(-MAX_FEED);
  }
  /** Neueste zuerst; `after` = nur neuere als diese Laufnummer. */
  getFeed(q: { after?: number; guildId?: string; limit: number }) {
    const list = this.feed.filter((m) => (!q.after || m.seq > q.after) && (!q.guildId || m.guildId === q.guildId));
    return { messages: list.slice(-q.limit).reverse(), lastSeq: this.seq };
  }
  setStatus(report: BotStatusReport) { this.status = { report, at: new Date() }; }
  getStatus() {
    if (!this.status) return { online: false, reportedAt: null, report: null };
    return { online: Date.now() - this.status.at.getTime() < BOT_STALE_MS && this.status.report.ready, reportedAt: this.status.at.toISOString(), report: this.status.report };
  }
}
