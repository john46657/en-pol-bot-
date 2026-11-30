import { Injectable } from '@nestjs/common';
import { AppError } from '../common/errors';
import { loadEnv } from '../config/env';
import { discord, ensureOk } from './discord-rest';
import { OwnerMonitorService, type OwnerMessage } from './owner-monitor.service';

/** Discord-Kanaltypen, die angelegt werden können. */
const TYPE = { text: 0, voice: 2, category: 4, announcement: 5, stage: 13, forum: 15 } as const;
const TYPE_NAME: Record<number, string> = { 0: 'text', 2: 'voice', 4: 'category', 5: 'announcement', 13: 'stage', 15: 'forum' };
export type ChannelKind = keyof typeof TYPE;

export interface EmbedInput { title?: string; description?: string; url?: string; color?: number; image?: string; thumbnail?: string; footer?: string; author?: string; timestamp?: boolean }
const DAY = 86_400_000;
/** Discord löscht per Sammel-Löschen nur Nachrichten, die jünger als 14 Tage sind. */
const BULK_MAX_AGE = 14 * DAY - 60_000;
const snowflakeTime = (id: string) => Number((BigInt(id) >> 22n) + 1420070400000n);

/**
 * Owner-Bereich: Server-Struktur (Kanäle, Rollen), Senden (Embeds an mehrere Kanäle), Verlauf durchsuchen und aufräumen.
 * Alles direkt über die Discord-API mit dem Bot-Token, nur auf Servern/Kanälen des Bots.
 */
@Injectable()
export class OwnerToolsService {
  private readonly env = loadEnv();
  constructor(private readonly owner: OwnerMonitorService) {}
  private get token() { return this.env.DISCORD_TOKEN; }

  // ---- Struktur ----
  async structure(guildId: string) {
    await this.owner.knownGuild(guildId);
    const [cr, rr] = await Promise.all([discord(this.token, 'GET', `/guilds/${guildId}/channels`), discord(this.token, 'GET', `/guilds/${guildId}/roles`)]);
    await ensureOk(cr, 'Kanäle laden'); await ensureOk(rr, 'Rollen laden');
    const channels = ((await cr.json()) as { id: string; name: string; type: number; parent_id: string | null; position: number; topic?: string | null; rate_limit_per_user?: number; nsfw?: boolean }[])
      .filter((c) => c.type in TYPE_NAME)
      .map((c) => ({ id: c.id, name: c.name, kind: TYPE_NAME[c.type]!, parentId: c.parent_id, position: c.position, topic: c.topic ?? null, slowmode: c.rate_limit_per_user ?? 0, nsfw: !!c.nsfw }));
    const roles = ((await rr.json()) as { id: string; name: string; color: number; position: number; hoist: boolean; mentionable: boolean; managed: boolean }[])
      .filter((r) => r.id !== guildId).sort((a, b) => b.position - a.position)
      .map((r) => ({ id: r.id, name: r.name, color: r.color, position: r.position, hoist: r.hoist, mentionable: r.mentionable, managed: r.managed }));
    return { channels, roles };
  }

  async createChannel(guildId: string, b: { name: string; kind: ChannelKind; parentId?: string | null; topic?: string | null; slowmode?: number }) {
    await this.owner.knownGuild(guildId);
    const r = await discord(this.token, 'POST', `/guilds/${guildId}/channels`, {
      name: b.name, type: TYPE[b.kind], ...(b.kind !== 'category' && b.parentId ? { parent_id: b.parentId } : {}),
      ...(b.topic && (b.kind === 'text' || b.kind === 'announcement' || b.kind === 'forum') ? { topic: b.topic } : {}),
      ...(b.slowmode && b.kind === 'text' ? { rate_limit_per_user: b.slowmode } : {}),
    }, 'Owner-Bereich');
    await ensureOk(r, 'Kanal anlegen');
    const c = (await r.json()) as { id: string; name: string };
    return { id: c.id, name: c.name };
  }

  private async channelOf(guildId: string, channelId: string) {
    await this.owner.knownGuild(guildId);
    const r = await discord(this.token, 'GET', `/channels/${channelId}`);
    await ensureOk(r, 'Kanal laden', 'Kanal gibt es nicht mehr.');
    const c = (await r.json()) as { guild_id?: string };
    if (c.guild_id !== guildId) throw new AppError('NOT_FOUND', 'Kanal gehört nicht zu diesem Server.');
  }
  async updateChannel(guildId: string, channelId: string, b: { name?: string; topic?: string | null; slowmode?: number; parentId?: string | null; nsfw?: boolean }) {
    await this.channelOf(guildId, channelId);
    const body = { ...(b.name !== undefined ? { name: b.name } : {}), ...(b.topic !== undefined ? { topic: b.topic } : {}), ...(b.slowmode !== undefined ? { rate_limit_per_user: b.slowmode } : {}), ...(b.parentId !== undefined ? { parent_id: b.parentId } : {}), ...(b.nsfw !== undefined ? { nsfw: b.nsfw } : {}) };
    await ensureOk(await discord(this.token, 'PATCH', `/channels/${channelId}`, body, 'Owner-Bereich'), 'Kanal ändern', 'Kanal gibt es nicht mehr.');
  }
  async deleteChannel(guildId: string, channelId: string) {
    await this.channelOf(guildId, channelId);
    await ensureOk(await discord(this.token, 'DELETE', `/channels/${channelId}`, undefined, 'Owner-Bereich'), 'Kanal löschen', 'Kanal gibt es nicht mehr.');
  }

  private async roleOf(guildId: string, roleId: string) {
    const g = await this.owner.knownGuild(guildId);
    if (roleId === g.id) throw new AppError('VALIDATION_FAILED', '@everyone lässt sich hier nicht ändern.');
  }
  async createRole(guildId: string, b: { name: string; color?: number; hoist?: boolean; mentionable?: boolean }) {
    await this.owner.knownGuild(guildId);
    const r = await discord(this.token, 'POST', `/guilds/${guildId}/roles`, { name: b.name, color: b.color ?? 0, hoist: !!b.hoist, mentionable: !!b.mentionable, permissions: '0' }, 'Owner-Bereich');
    await ensureOk(r, 'Rolle anlegen');
    const role = (await r.json()) as { id: string; name: string };
    return { id: role.id, name: role.name };
  }
  async updateRole(guildId: string, roleId: string, b: { name?: string; color?: number; hoist?: boolean; mentionable?: boolean }) {
    await this.roleOf(guildId, roleId);
    await ensureOk(await discord(this.token, 'PATCH', `/guilds/${guildId}/roles/${roleId}`, b, 'Owner-Bereich'), 'Rolle ändern', 'Rolle gibt es nicht mehr.');
  }
  async deleteRole(guildId: string, roleId: string) {
    await this.roleOf(guildId, roleId);
    await ensureOk(await discord(this.token, 'DELETE', `/guilds/${guildId}/roles/${roleId}`, undefined, 'Owner-Bereich'), 'Rolle löschen', 'Rolle gibt es nicht mehr.');
  }

  // ---- Senden (Embeds / Ankündigungen) ----
  /** Dieselbe Nachricht in mehrere Kanäle; Ergebnis je Kanal (ein Fehler hält die anderen nicht auf). */
  async broadcast(b: { channelIds: string[]; content?: string; embed?: EmbedInput | null; allowEveryone?: boolean }) {
    const e = b.embed;
    const embed = e && (e.title || e.description || e.image) ? {
      ...(e.title ? { title: e.title } : {}), ...(e.description ? { description: e.description } : {}), ...(e.url ? { url: e.url } : {}),
      ...(e.color != null ? { color: e.color } : {}), ...(e.image ? { image: { url: e.image } } : {}), ...(e.thumbnail ? { thumbnail: { url: e.thumbnail } } : {}),
      ...(e.footer ? { footer: { text: e.footer } } : {}), ...(e.author ? { author: { name: e.author } } : {}), ...(e.timestamp ? { timestamp: new Date().toISOString() } : {}),
    } : null;
    if (!b.content?.trim() && !embed) throw new AppError('VALIDATION_FAILED', 'Text oder Embed (Titel, Beschreibung oder Bild) fehlt.');
    const body = { ...(b.content?.trim() ? { content: b.content } : {}), ...(embed ? { embeds: [embed] } : {}), allowed_mentions: { parse: b.allowEveryone ? ['users', 'roles', 'everyone'] : ['users', 'roles'] } };
    const results: { channelId: string; name: string; ok: boolean; error?: string; messageId?: string }[] = [];
    for (const id of [...new Set(b.channelIds)]) {
      let name = id;
      try {
        name = (await this.owner.knownChannel(id)).channel.name;
        const r = await discord(this.token, 'POST', `/channels/${id}/messages`, body);
        await ensureOk(r, `Senden in #${name}`, 'Kanal gibt es nicht mehr.');
        results.push({ channelId: id, name, ok: true, messageId: ((await r.json()) as { id: string }).id });
      } catch (err) {
        results.push({ channelId: id, name, ok: false, error: err instanceof Error ? err.message : 'Fehler' });
      }
    }
    return { sent: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok).length, results };
  }

  // ---- Verlauf durchsuchen & aufräumen ----
  /** Durchsucht die letzten `depth` Nachrichten (Discord bietet Bots keine Suche) nach Text und/oder Person. */
  async search(channelId: string, q: { text?: string; author?: string; depth: number; hasAttachment?: boolean }) {
    const all = await this.owner.scan(channelId, q.depth);
    const text = q.text?.trim().toLowerCase();
    const author = q.author?.trim().toLowerCase();
    const matches = all.filter((m) => (!text || m.content.toLowerCase().includes(text) || m.embeds.some((e) => `${e.title ?? ''} ${e.description ?? ''}`.toLowerCase().includes(text)))
      && (!author || m.author.id === author || m.author.name.toLowerCase().includes(author) || m.author.username.toLowerCase().includes(author))
      && (!q.hasAttachment || m.attachments.length > 0));
    const oldest = all.at(-1)?.createdAt ?? null;
    return { scanned: all.length, oldest, matches: matches.slice(0, 500) as OwnerMessage[] };
  }

  /**
   * Ausgewählte Nachrichten löschen: jüngere als 14 Tage gesammelt (bis 100 je Aufruf), ältere einzeln (höchstens 50,
   * Discord bremst Einzel-Löschungen stark).
   */
  async purge(channelId: string, ids: string[]) {
    await this.owner.knownChannel(channelId);
    const unique = [...new Set(ids)];
    const now = Date.now();
    const fresh = unique.filter((id) => now - snowflakeTime(id) < BULK_MAX_AGE);
    const old = unique.filter((id) => now - snowflakeTime(id) >= BULK_MAX_AGE);
    let deleted = 0;
    const errors: string[] = [];
    for (let i = 0; i < fresh.length; i += 100) {
      const chunk = fresh.slice(i, i + 100);
      const r = chunk.length === 1
        ? await discord(this.token, 'DELETE', `/channels/${channelId}/messages/${chunk[0]}`, undefined, 'Owner-Bereich: Aufräumen')
        : await discord(this.token, 'POST', `/channels/${channelId}/messages/bulk-delete`, { messages: chunk }, 'Owner-Bereich: Aufräumen');
      try { await ensureOk(r, 'Löschen', 'Nachrichten gibt es nicht mehr.'); deleted += chunk.length; } catch (e) { errors.push(e instanceof Error ? e.message : 'Fehler'); }
    }
    const oldDo = old.slice(0, 50);
    for (const id of oldDo) {
      const r = await discord(this.token, 'DELETE', `/channels/${channelId}/messages/${id}`, undefined, 'Owner-Bereich: Aufräumen');
      if (r.ok || r.status === 404) deleted++;
      else if (r.status === 429) { errors.push('Discord bremst – ältere Nachrichten bitte in Etappen löschen.'); break; }
      else { try { await ensureOk(r, 'Löschen'); } catch (e) { errors.push(e instanceof Error ? e.message : 'Fehler'); break; } }
    }
    return { deleted, skipped: unique.length - deleted, errors: [...new Set(errors)] };
  }
}
