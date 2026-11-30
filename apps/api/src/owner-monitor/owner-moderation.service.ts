import { Injectable } from '@nestjs/common';
import { AppError } from '../common/errors';
import { runInGuild } from '../common/guild-context';
import { loadEnv } from '../config/env';
import { DiscordService } from '../discord/discord.service';
import { discord, ensureOk } from './discord-rest';
import { OwnerMonitorService } from './owner-monitor.service';

interface RawUser { id: string; username: string; global_name?: string | null; avatar?: string | null; bot?: boolean }
interface RawMember { user: RawUser; nick?: string | null; avatar?: string | null; roles: string[]; joined_at: string; communication_disabled_until?: string | null; pending?: boolean }
export interface OwnerMember {
  id: string; username: string; name: string; avatar: string | null; bot: boolean; joinedAt: string; createdAt: string;
  roles: { id: string; name: string; color: number }[]; timeoutUntil: string | null; isGuildOwner: boolean;
}

const avatarUrl = (u: RawUser) => (u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128` : null);
const snowflakeDate = (id: string) => new Date(Number((BigInt(id) >> 22n) + 1420070400000n)).toISOString();
const MAX_TIMEOUT_MIN = 28 * 24 * 60; // Discord: höchstens 28 Tage

/**
 * Owner-Bereich: Nachrichten verwalten und Moderation (Mitglieder, Bans, Rollen, Timeout, Direktnachricht, Server verlassen).
 * Alles direkt über die Discord-API mit dem Bot-Token; Grund (`reason`) landet im Discord-Audit-Log des Servers.
 */
@Injectable()
export class OwnerModerationService {
  private readonly env = loadEnv();
  constructor(private readonly owner: OwnerMonitorService, private readonly d: DiscordService) {}
  private get token() { return this.env.DISCORD_TOKEN; }

  // ---- Nachrichten ----
  async deleteMessage(channelId: string, messageId: string) {
    await this.owner.knownChannel(channelId);
    await ensureOk(await discord(this.token, 'DELETE', `/channels/${channelId}/messages/${messageId}`), 'Nachricht löschen', 'Nachricht gibt es nicht mehr.');
  }
  async pin(channelId: string, messageId: string, pinned: boolean) {
    await this.owner.knownChannel(channelId);
    await ensureOk(await discord(this.token, pinned ? 'PUT' : 'DELETE', `/channels/${channelId}/pins/${messageId}`), pinned ? 'Anpinnen' : 'Lösen', 'Nachricht gibt es nicht mehr.');
  }
  async react(channelId: string, messageId: string, emoji: string, add: boolean) {
    await this.owner.knownChannel(channelId);
    await ensureOk(await discord(this.token, add ? 'PUT' : 'DELETE', `/channels/${channelId}/messages/${messageId}/reactions/${encodeURIComponent(emoji)}/@me`), 'Reagieren', 'Nachricht gibt es nicht mehr.');
  }
  /** Nur eigene Nachrichten des Bots lassen sich bearbeiten (Discord-Regel). */
  async edit(channelId: string, messageId: string, content: string) {
    await this.owner.knownChannel(channelId);
    const r = await discord(this.token, 'PATCH', `/channels/${channelId}/messages/${messageId}`, { content, allowed_mentions: { parse: ['users', 'roles'] } });
    if (r.status === 403) throw new AppError('PERMISSION_DENIED', 'Nur Nachrichten des Bots lassen sich bearbeiten.');
    await ensureOk(r, 'Bearbeiten', 'Nachricht gibt es nicht mehr.');
  }

  // ---- Mitglieder ----
  private async guild(guildId: string) {
    const g = (await runInGuild(null, async () => await this.d.guilds())).find((x) => x.id === guildId);
    if (!g) throw new AppError('NOT_FOUND', 'Server nicht gefunden – ist der Bot dort?');
    return g;
  }
  private async guildOwnerId(guildId: string): Promise<string | null> {
    const r = await discord(this.token, 'GET', `/guilds/${guildId}`);
    return r.ok ? ((await r.json()) as { owner_id?: string }).owner_id ?? null : null;
  }
  private mapMember(m: RawMember, roles: { id: string; name: string; color: number; position: number }[], ownerId: string | null): OwnerMember {
    const byId = new Map(roles.map((r) => [r.id, r]));
    return {
      id: m.user.id, username: m.user.username, name: m.nick || m.user.global_name || m.user.username, avatar: avatarUrl(m.user), bot: !!m.user.bot,
      joinedAt: m.joined_at, createdAt: snowflakeDate(m.user.id),
      roles: m.roles.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => !!r).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name, color: r.color })),
      timeoutUntil: m.communication_disabled_until && Date.parse(m.communication_disabled_until) > Date.now() ? m.communication_disabled_until : null,
      isGuildOwner: m.user.id === ownerId,
    };
  }

  /** Suche nach Name (leer = die ersten 100 Mitglieder; braucht dann den „Server Members“-Intent). */
  async members(guildId: string, query: string) {
    const g = await this.guild(guildId);
    const q = query.trim();
    const r = await discord(this.token, 'GET', q ? `/guilds/${guildId}/members/search?query=${encodeURIComponent(q)}&limit=50` : `/guilds/${guildId}/members?limit=100`);
    if (r.status === 403 && !q) throw new AppError('PERMISSION_DENIED', 'Mitgliederliste geht nur mit dem „Server Members Intent“ (Developer Portal → Bot). Suche nach Namen geht trotzdem.');
    await ensureOk(r, 'Mitglieder laden');
    const ownerId = await this.guildOwnerId(guildId);
    const list = ((await r.json()) as RawMember[]).map((m) => this.mapMember(m, g.roles, ownerId));
    return { members: list, roles: [...g.roles].sort((a, b) => b.position - a.position).filter((x) => x.id !== guildId).map((x) => ({ id: x.id, name: x.name, color: x.color })) };
  }

  async member(guildId: string, userId: string) {
    const g = await this.guild(guildId);
    const r = await discord(this.token, 'GET', `/guilds/${guildId}/members/${userId}`);
    if (r.status === 404) {
      const ban = await discord(this.token, 'GET', `/guilds/${guildId}/bans/${userId}`);
      if (ban.ok) { const b = (await ban.json()) as { user: RawUser; reason: string | null }; return { member: null, banned: { user: { id: b.user.id, name: b.user.global_name || b.user.username, avatar: avatarUrl(b.user) }, reason: b.reason } }; }
      throw new AppError('NOT_FOUND', 'Diese Person ist nicht (mehr) auf dem Server.');
    }
    await ensureOk(r, 'Mitglied laden');
    return { member: this.mapMember((await r.json()) as RawMember, g.roles, await this.guildOwnerId(guildId)), banned: null };
  }

  private async guardTarget(guildId: string, userId: string) {
    const me = await this.owner.ownerDiscordId();
    if (userId === me) throw new AppError('VALIDATION_FAILED', 'Das bist du selbst.');
    const bot = await this.owner.botUserId();
    if (bot && userId === bot) throw new AppError('VALIDATION_FAILED', 'Das ist der Bot selbst.');
    if (userId === (await this.guildOwnerId(guildId))) throw new AppError('VALIDATION_FAILED', 'Der Besitzer des Servers kann nicht moderiert werden.');
  }

  async kick(guildId: string, userId: string, reason?: string) {
    await this.guild(guildId); await this.guardTarget(guildId, userId);
    await ensureOk(await discord(this.token, 'DELETE', `/guilds/${guildId}/members/${userId}`, undefined, reason), 'Kicken', 'Diese Person ist nicht (mehr) auf dem Server.');
  }
  async ban(guildId: string, userId: string, o: { reason?: string; deleteHours: number }) {
    await this.guild(guildId); await this.guardTarget(guildId, userId);
    await ensureOk(await discord(this.token, 'PUT', `/guilds/${guildId}/bans/${userId}`, { delete_message_seconds: Math.min(o.deleteHours, 168) * 3600 }, o.reason), 'Bannen');
  }
  async unban(guildId: string, userId: string, reason?: string) {
    await this.guild(guildId);
    await ensureOk(await discord(this.token, 'DELETE', `/guilds/${guildId}/bans/${userId}`, undefined, reason), 'Entbannen', 'Diese Person ist nicht gebannt.');
  }
  async bans(guildId: string) {
    await this.guild(guildId);
    const r = await discord(this.token, 'GET', `/guilds/${guildId}/bans?limit=200`);
    await ensureOk(r, 'Bans laden');
    return ((await r.json()) as { user: RawUser; reason: string | null }[]).map((b) => ({ id: b.user.id, name: b.user.global_name || b.user.username, username: b.user.username, avatar: avatarUrl(b.user), reason: b.reason }));
  }
  /** Timeout in Minuten (0 = aufheben). */
  async timeout(guildId: string, userId: string, minutes: number, reason?: string) {
    await this.guild(guildId); await this.guardTarget(guildId, userId);
    const until = minutes > 0 ? new Date(Date.now() + Math.min(minutes, MAX_TIMEOUT_MIN) * 60_000).toISOString() : null;
    await ensureOk(await discord(this.token, 'PATCH', `/guilds/${guildId}/members/${userId}`, { communication_disabled_until: until }, reason), minutes > 0 ? 'Timeout' : 'Timeout aufheben', 'Diese Person ist nicht (mehr) auf dem Server.');
    return { until };
  }
  async role(guildId: string, userId: string, roleId: string, add: boolean, reason?: string) {
    const g = await this.guild(guildId);
    if (!g.roles.some((r) => r.id === roleId) || roleId === guildId) throw new AppError('NOT_FOUND', 'Rolle gibt es auf diesem Server nicht.');
    await ensureOk(await discord(this.token, add ? 'PUT' : 'DELETE', `/guilds/${guildId}/members/${userId}/roles/${roleId}`, undefined, reason), add ? 'Rolle geben' : 'Rolle nehmen', 'Diese Person ist nicht (mehr) auf dem Server.');
  }
  /** Direktnachricht als Bot. */
  async dm(userId: string, content: string) {
    const ch = await discord(this.token, 'POST', '/users/@me/channels', { recipient_id: userId });
    await ensureOk(ch, 'Direktnachricht', 'Person nicht gefunden.');
    const { id } = (await ch.json()) as { id: string };
    const r = await discord(this.token, 'POST', `/channels/${id}/messages`, { content, allowed_mentions: { parse: [] } });
    if (r.status === 403) throw new AppError('PERMISSION_DENIED', 'Die Person nimmt keine Direktnachrichten an (Privatsphäre-Einstellung oder kein gemeinsamer Server).');
    await ensureOk(r, 'Direktnachricht');
  }
  /** Bot verlässt einen Server. */
  async leave(guildId: string) {
    await this.guild(guildId);
    await ensureOk(await discord(this.token, 'DELETE', `/users/@me/guilds/${guildId}`), 'Server verlassen', 'Der Bot ist nicht (mehr) auf diesem Server.');
  }
}
