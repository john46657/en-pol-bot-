import { Injectable, Logger } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { runInGuild } from '../common/guild-context';
import { loadEnv } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { discord } from './discord-rest';
import type { FeedInput } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';

export interface AlertSettings { keywords: string[]; mentions: boolean; dm: boolean; ignoreBots: boolean }
export const DEFAULT_ALERTS: AlertSettings = { keywords: [], mentions: true, dm: true, ignoreBots: true };
export interface Alert { seq: number; at: string; reason: string; message: FeedInput }

const KEY = 'owner.alerts';
const MAX = 300;
/** Höchstens so viele Direktnachrichten pro Minute (der Rest erscheint nur im Owner-Bereich). */
const DM_PER_MIN = 6;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Stichwort-Alarm: neue Nachrichten aus dem Live-Feed werden gegen die Stichwörter (und Erwähnungen des Owners) geprüft.
 * Treffer → Liste im Owner-Bereich (nur im Speicher) und optional Direktnachricht an den Owner. Gespeichert werden nur die Einstellungen.
 */
@Injectable()
export class OwnerAlertsService {
  private readonly env = loadEnv();
  private readonly log = new Logger('OwnerAlerts');
  private alerts: Alert[] = [];
  private seq = 0;
  private cache: AlertSettings | null = null;
  private dmTimes: number[] = [];
  constructor(private readonly prisma: PrismaService, private readonly owner: OwnerMonitorService) {}

  async settings(): Promise<AlertSettings> {
    if (this.cache) return this.cache;
    const v = (await runInGuild(null, async () => await this.prisma.systemSetting.findUnique({ where: { key: KEY } })))?.value as Partial<AlertSettings> | undefined;
    this.cache = { ...DEFAULT_ALERTS, ...(v ?? {}) };
    return this.cache;
  }
  async save(s: AlertSettings) {
    const value = { ...s, keywords: [...new Set(s.keywords.map((k) => k.trim()).filter(Boolean))] };
    await runInGuild(null, async () => await this.prisma.systemSetting.upsert({ where: { key: KEY }, create: { key: KEY, value: value as unknown as Prisma.InputJsonValue }, update: { value: value as unknown as Prisma.InputJsonValue } }));
    this.cache = value;
    return value;
  }

  /** Grund des Treffers oder `null`. Stichwörter als ganze Wörter, Groß-/Kleinschreibung egal; `*` am Ende = Wortanfang. */
  match(m: FeedInput, s: AlertSettings, ownerId: string | null): string | null {
    if (ownerId && m.authorId === ownerId) return null; // eigene Nachrichten nie
    if (s.ignoreBots && m.bot) return null;
    if (s.mentions && ownerId && m.content.includes(`<@${ownerId}>`)) return 'Erwähnung von dir';
    for (const k of s.keywords) {
      const word = k.endsWith('*') ? `${esc(k.slice(0, -1))}\\p{L}*` : esc(k);
      if (new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'iu').test(m.content)) return `Stichwort „${k}“`;
    }
    return null;
  }

  async check(list: FeedInput[]) {
    const s = await this.settings();
    if (!s.keywords.length && !s.mentions) return;
    const ownerId = await this.owner.ownerDiscordId();
    for (const m of list) {
      const reason = this.match(m, s, ownerId);
      if (!reason) continue;
      this.alerts.push({ seq: ++this.seq, at: new Date().toISOString(), reason, message: m });
      if (this.alerts.length > MAX) this.alerts = this.alerts.slice(-MAX);
      if (s.dm && ownerId) void this.dm(ownerId, reason, m).catch((e) => this.log.warn(`DM failed: ${e instanceof Error ? e.message : e}`));
    }
  }

  private async dm(ownerId: string, reason: string, m: FeedInput) {
    const now = Date.now();
    this.dmTimes = this.dmTimes.filter((t) => now - t < 60_000);
    if (this.dmTimes.length >= DM_PER_MIN) return;
    this.dmTimes.push(now);
    const token = this.env.DISCORD_TOKEN;
    const ch = await discord(token, 'POST', '/users/@me/channels', { recipient_id: ownerId });
    if (!ch.ok) return;
    const { id } = (await ch.json()) as { id: string };
    const link = `https://discord.com/channels/${m.guildId}/${m.channelId}/${m.id}`;
    await discord(token, 'POST', `/channels/${id}/messages`, {
      embeds: [{ title: `🔔 ${reason}`, description: (m.content || '(kein Text)').slice(0, 1500), color: 0xf59e0b, author: { name: m.authorName.slice(0, 100) }, fields: [{ name: 'Wo', value: `${m.guildName} · <#${m.channelId}> · [zur Nachricht](${link})` }], timestamp: m.createdAt }],
      allowed_mentions: { parse: [] },
    });
  }

  list(after?: number) { return { alerts: this.alerts.filter((a) => !after || a.seq > after).slice(-200).reverse(), lastSeq: this.seq }; }
  clear() { this.alerts = []; }
}
