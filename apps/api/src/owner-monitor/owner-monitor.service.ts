import { Injectable } from '@nestjs/common';
import { AppError } from '../common/errors';
import { runInGuild } from '../common/guild-context';
import { loadEnv } from '../config/env';
import { DiscordService } from '../discord/discord.service';
import { PrismaService } from '../prisma/prisma.service';

const API = 'https://discord.com/api/v10';

export interface OwnerChannel { id: string; name: string; kind: 'text' | 'voice' | 'thread'; parentId: string | null; parentName: string | null; position: number; canView: boolean | null }
export interface OwnerGuild { id: string; name: string; icon: string | null; channels: OwnerChannel[] }
export interface OwnerMessage {
  id: string; channelId: string; content: string; createdAt: string; editedAt: string | null; pinned: boolean;
  author: { id: string; name: string; username: string; avatar: string | null; bot: boolean };
  attachments: { id: string; name: string; url: string; contentType: string | null; size: number }[];
  embeds: { title: string | null; description: string | null; url: string | null; color: number | null; image: string | null }[];
  stickers: string[];
  replyTo: { id: string; author: string; content: string } | null;
  system: boolean;
}

interface RawUser { id: string; username: string; global_name?: string | null; avatar?: string | null; bot?: boolean }
interface RawMessage {
  id: string; channel_id: string; type: number; content: string; timestamp: string; edited_timestamp: string | null; pinned: boolean;
  author: RawUser; member?: { nick?: string | null };
  attachments?: { id: string; filename: string; url: string; content_type?: string; size: number }[];
  embeds?: { title?: string; description?: string; url?: string; color?: number; image?: { url: string }; thumbnail?: { url: string } }[];
  sticker_items?: { name: string }[];
  referenced_message?: RawMessage | null;
}

const avatarUrl = (u: RawUser) => (u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : null);
/** Nachrichtentypen, die normale Inhalte sind (Standard, Antwort, Slash-Befehl, Kontextmenü). */
const NORMAL = new Set([0, 19, 20, 23]);

/**
 * Owner-Monitor: alle Kanäle der Bot-Server und deren Nachrichten. Ausschließlich für den Owner (globaler Systemadministrator);
 * die Nachrichten werden nicht gespeichert, sondern bei jedem Abruf direkt über den Bot-Token bei Discord gelesen.
 */
@Injectable()
export class OwnerMonitorService {
  private readonly env = loadEnv();
  private ownerCache: { at: number; id: string | null } | null = null;
  constructor(private readonly discord: DiscordService, private readonly prisma: PrismaService) {}

  /**
   * Discord-ID des Bot-Owners: `BOT_OWNER_ID` aus der .env, sonst der Besitzer der Bot-Anwendung laut Discord
   * (bei einem Entwickler-Team dessen Besitzer). Bewusst KEINE Rolle – auch Systemadministratoren kommen nicht rein.
   */
  async ownerDiscordId(): Promise<string | null> {
    if (this.env.BOT_OWNER_ID) return this.env.BOT_OWNER_ID;
    const token = this.env.DISCORD_TOKEN;
    if (!token) return null;
    if (this.ownerCache && Date.now() - this.ownerCache.at < 10 * 60_000) return this.ownerCache.id;
    try {
      const r = await fetch(`${API}/oauth2/applications/@me`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
      if (!r.ok) return this.ownerCache?.id ?? null;
      const app = (await r.json()) as { owner?: { id: string }; team?: { owner_user_id: string } | null };
      const id = app.team?.owner_user_id ?? app.owner?.id ?? null;
      this.ownerCache = { at: Date.now(), id };
      return id;
    } catch { return this.ownerCache?.id ?? null; }
  }

  /** Ist dieser Benutzer (über sein verknüpftes Discord-Konto) der Bot-Owner? */
  async isOwner(userId: string | null | undefined): Promise<boolean> {
    if (!userId) return false;
    const [owner, link] = await Promise.all([this.ownerDiscordId(), this.prisma.discordLink.findUnique({ where: { userId }, select: { discordId: true } })]);
    return !!owner && link?.discordId === owner;
  }

  async assertOwner(userId: string | null | undefined) {
    // bewusst 404 statt 403: für alle anderen existiert die Seite nicht
    if (!(await this.isOwner(userId))) throw new AppError('NOT_FOUND', 'Nicht gefunden.');
  }

  async channels(): Promise<{ guilds: OwnerGuild[]; botReady: boolean }> {
    const guilds = await runInGuild(null, async () => await this.discord.guilds());
    return {
      botReady: !!this.env.DISCORD_TOKEN,
      guilds: guilds.map((g) => {
        const cats = new Map(g.channels.filter((c) => c.type === 'category').map((c) => [c.id, c.name]));
        const byId = new Map(g.channels.map((c) => [c.id, c]));
        const list: OwnerChannel[] = g.channels.filter((c) => c.type === 'text' || c.type === 'voice').map((c) => ({
          id: c.id, name: c.name, kind: c.type as 'text' | 'voice', parentId: c.parentId, parentName: c.parentId ? cats.get(c.parentId) ?? null : null, position: c.position, canView: c.bot ? c.bot.view : null,
        }));
        for (const t of g.threads ?? []) {
          const parent = byId.get(t.parentId);
          list.push({ id: t.id, name: t.name, kind: 'thread', parentId: t.parentId, parentName: parent?.name ?? null, position: 10_000, canView: null });
        }
        return { id: g.id, name: g.name, icon: g.icon, channels: list };
      }),
    };
  }

  /** Gehört der Kanal zu einem der Bot-Server? (keine beliebigen Kanal-IDs abfragen) */
  private async known(channelId: string) {
    const { guilds } = await this.channels();
    const g = guilds.find((x) => x.channels.some((c) => c.id === channelId));
    if (!g) throw new AppError('NOT_FOUND', 'Kanal nicht gefunden – ist er auf einem Server des Bots?');
    return { guild: g, channel: g.channels.find((c) => c.id === channelId)! };
  }

  async messages(channelId: string, q: { before?: string; after?: string; limit: number }) {
    const { guild, channel } = await this.known(channelId);
    const token = this.env.DISCORD_TOKEN;
    if (!token) throw new AppError('CAPABILITY_UNAVAILABLE', 'DISCORD_TOKEN ist in der API nicht gesetzt – Nachrichten können nicht gelesen werden.');
    const params = new URLSearchParams({ limit: String(q.limit) });
    if (q.before) params.set('before', q.before);
    else if (q.after) params.set('after', q.after);
    let r: Response;
    try {
      r = await fetch(`${API}/channels/${channelId}/messages?${params}`, { headers: { authorization: `Bot ${token}` }, signal: AbortSignal.timeout(10_000) });
    } catch {
      throw new AppError('CAPABILITY_UNAVAILABLE', 'Discord ist gerade nicht erreichbar.');
    }
    if (r.status === 403) throw new AppError('PERMISSION_DENIED', `Der Bot darf #${channel.name} nicht lesen (Rechte „Kanal ansehen“ + „Nachrichtenverlauf lesen“ fehlen).`);
    if (r.status === 404) throw new AppError('NOT_FOUND', 'Kanal existiert auf Discord nicht mehr.');
    if (r.status === 429) throw new AppError('RATE_LIMITED', 'Discord bremst gerade (Rate-Limit) – gleich nochmal.');
    if (!r.ok) throw new AppError('CAPABILITY_UNAVAILABLE', `Discord antwortet mit ${r.status}.`);
    const raw = (await r.json()) as RawMessage[];
    // Discord liefert neueste zuerst → für die Anzeige chronologisch
    const messages = raw.map((m) => this.map(m)).sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
    // Ohne „Message Content Intent“ liefert Discord leere Inhalte
    const contentHidden = raw.length > 0 && raw.every((m) => !m.content && !m.attachments?.length && !m.embeds?.length && !m.sticker_items?.length && NORMAL.has(m.type) && !m.author.bot);
    return { guildId: guild.id, channel, messages, contentHidden };
  }

  private map(m: RawMessage): OwnerMessage {
    const name = (u: RawUser, nick?: string | null) => nick || u.global_name || u.username;
    const ref = m.referenced_message;
    return {
      id: m.id, channelId: m.channel_id, content: m.content ?? '', createdAt: m.timestamp, editedAt: m.edited_timestamp, pinned: m.pinned,
      author: { id: m.author.id, name: name(m.author, m.member?.nick), username: m.author.username, avatar: avatarUrl(m.author), bot: !!m.author.bot },
      attachments: (m.attachments ?? []).map((a) => ({ id: a.id, name: a.filename, url: a.url, contentType: a.content_type ?? null, size: a.size })),
      embeds: (m.embeds ?? []).map((e) => ({ title: e.title ?? null, description: e.description ?? null, url: e.url ?? null, color: e.color ?? null, image: e.image?.url ?? e.thumbnail?.url ?? null })),
      stickers: (m.sticker_items ?? []).map((s) => s.name),
      replyTo: ref ? { id: ref.id, author: name(ref.author), content: (ref.content ?? '').slice(0, 140) } : null,
      system: !NORMAL.has(m.type),
    };
  }
}
