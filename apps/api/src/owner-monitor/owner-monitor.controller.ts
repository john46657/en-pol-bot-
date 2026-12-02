import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { BotService, CurrentActor, RequirePermission } from '../authz/decorators';
import type { Actor } from '../audit/audit.service';
import { runInGuild } from '../common/guild-context';
import { zodBody } from '../common/zod.pipe';
import { AppError } from '../common/errors';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerLiveService } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';
import { OwnerModerationService } from './owner-moderation.service';
import { OwnerToolsService } from './owner-tools.service';
import { OwnerAlertsService } from './owner-alerts.service';
import { OwnerPremiumService } from './owner-premium.service';
import { OwnerControlService } from './owner-control.service';
import { PREMIUM_TIERS } from '@enrp/shared';

const sf = z.string().regex(/^\d{15,25}$/);
const msgQ = z.object({ before: sf.optional(), after: sf.optional(), limit: z.coerce.number().int().min(1).max(100).default(50) });
const sendBody = z.object({ content: z.string().trim().min(1, 'Nachricht ist leer.').max(2000, 'Höchstens 2000 Zeichen.'), replyTo: sf.optional(), allowEveryone: z.boolean().optional() });
const feedQ = z.object({ after: z.coerce.number().int().min(0).optional(), guildId: sf.optional(), limit: z.coerce.number().int().min(1).max(500).default(200) });
const presenceBody = z.object({
  status: z.enum(['online', 'idle', 'dnd', 'invisible']),
  activity: z.enum(['keine', 'spielt', 'streamt', 'hoert', 'schaut', 'benutzerdefiniert', 'wettkampf']),
  text: z.string().trim().max(128).nullable(),
  url: z.string().trim().url().max(300).regex(/^https:\/\/(www\.)?(twitch\.tv|youtube\.com)\//, 'Streamen geht nur mit einem Twitch- oder YouTube-Link.').nullable(),
}).refine((p) => p.activity === 'keine' || !!p.text, { message: 'Text für die Aktivität fehlt.', path: ['text'] })
  .refine((p) => p.activity !== 'streamt' || !!p.url, { message: 'Für „Streamt“ wird ein Twitch- oder YouTube-Link gebraucht.', path: ['url'] });

const reason = z.string().trim().max(400).optional();
const content = z.string().trim().min(1, 'Nachricht ist leer.').max(2000, 'Höchstens 2000 Zeichen.');
const pinBody = z.object({ pinned: z.boolean() });
const reactBody = z.object({ emoji: z.string().min(1).max(100).refine((e) => /^[^\s/]{1,20}$/u.test(e) || /^\w{1,32}:\d{15,25}$/.test(e), 'Ungültiges Emoji.'), add: z.boolean() });
const editBody = z.object({ content });
const membersQ = z.object({ q: z.string().max(100).default('') });
const reasonBody = z.object({ reason });
const banBody = z.object({ reason, deleteHours: z.number().int().min(0).max(168).default(0) });
const timeoutBody = z.object({ minutes: z.number().int().min(0).max(40_320), reason });
const dmBody = z.object({ content });
const leaveBody = z.object({ confirmName: z.string().max(100) });
const name = z.string().trim().min(1, 'Name fehlt.').max(100);
const color = z.number().int().min(0).max(0xffffff);
const createChannelBody = z.object({ name, kind: z.enum(['text', 'voice', 'category', 'announcement', 'stage', 'forum']), parentId: sf.nullable().optional(), topic: z.string().max(1024).nullable().optional(), slowmode: z.number().int().min(0).max(21_600).optional() });
const updateChannelBody = z.object({ name: name.optional(), topic: z.string().max(1024).nullable().optional(), slowmode: z.number().int().min(0).max(21_600).optional(), parentId: sf.nullable().optional(), nsfw: z.boolean().optional() });
const roleBody = z.object({ name, color: color.optional(), hoist: z.boolean().optional(), mentionable: z.boolean().optional() });
const updateRoleBody = roleBody.partial();
const httpsUrl = z.string().trim().url().max(500).regex(/^https:\/\//, 'Nur https-Links.');
const broadcastBody = z.object({
  channelIds: z.array(sf).min(1, 'Mindestens einen Kanal wählen.').max(25, 'Höchstens 25 Kanäle auf einmal.'),
  content: z.string().max(2000).optional(),
  embed: z.object({ title: z.string().max(256).optional(), description: z.string().max(4000).optional(), url: httpsUrl.optional(), color: color.optional(), image: httpsUrl.optional(), thumbnail: httpsUrl.optional(), footer: z.string().max(2048).optional(), author: z.string().max(256).optional(), timestamp: z.boolean().optional() }).nullable().optional(),
  allowEveryone: z.boolean().optional(),
});
const searchQ = z.object({ text: z.string().max(200).optional(), author: z.string().max(100).optional(), depth: z.coerce.number().int().min(100).max(2000).default(500), hasAttachment: z.enum(['0', '1']).optional() });
const purgeBody = z.object({ ids: z.array(sf).min(1).max(500) });
const alertsBody = z.object({ keywords: z.array(z.string().trim().min(2, 'Stichwort zu kurz (mind. 2 Zeichen).').max(50)).max(50), mentions: z.boolean(), dm: z.boolean(), ignoreBots: z.boolean() });
const alertsQ = z.object({ after: z.coerce.number().int().min(0).optional() });
const statsQ = z.object({ guildId: sf.optional() });
const tier = z.enum(PREMIUM_TIERS);
const days = z.number().int().min(1, 'Mindestens 1 Tag.').max(3650, 'Höchstens 10 Jahre.').nullable();
const note = z.string().trim().max(300).nullable().optional();
const premiumBulkBody = z.object({ guildIds: z.array(sf).min(1, 'Mindestens einen Server wählen.').max(200), action: z.enum(['grant', 'extend', 'revoke']), tier: tier.optional(), days, note })
  .refine((b) => b.action !== 'grant' || !!b.tier, { message: 'Stufe fehlt.', path: ['tier'] });
const premiumModulesBody = z.object({ locked: z.record(z.string().max(40), tier) });
const premiumCodesBody = z.object({ tier, days, count: z.number().int().min(1).max(50).default(1), note });
const bannerBody = z.object({ text: z.string().trim().min(1, 'Text fehlt.').max(300, 'Höchstens 300 Zeichen.'), level: z.enum(['info', 'warning', 'danger']), until: z.string().datetime().nullable() });
const premiumSettingsBody = z.object({ trial: z.object({ days: z.number().int().min(0).max(90), tier }), remind: z.boolean() });
const maintenanceBody = z.object({ on: z.boolean(), message: z.string().trim().max(300).default('') });
const blockBody = z.object({ kind: z.enum(['guild', 'user']), id: sf, reason: z.string().trim().max(300).nullable().optional(), name: z.string().trim().max(100).nullable().optional() });
const blockKind = z.enum(['guild', 'user']);
const redeemBody = z.object({ code: z.string().trim().min(8, 'Code zu kurz.').max(40) });
const logsQ = z.object({ after: z.coerce.number().int().min(0).optional(), source: z.enum(['api', 'bot']).optional(), level: z.enum(['error', 'warn']).optional(), limit: z.coerce.number().int().min(1).max(2000).default(500) });

/** Owner-Bereich: alle Kanäle, Live-Feed, Server, Bot. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Bot-Owner ist. */
@ApiTags('owner')
@Controller('owner')
export class OwnerMonitorController {
  constructor(private readonly s: OwnerMonitorService, private readonly live: OwnerLiveService, private readonly prisma: PrismaService, private readonly mod: OwnerModerationService, private readonly tools: OwnerToolsService, private readonly alerts: OwnerAlertsService, private readonly premium: OwnerPremiumService, private readonly control: OwnerControlService) {}
  private owner(a: Actor) { return this.s.assertOwner(a.userId); }

  /** Darf ich die Owner-Seite sehen? (Menüpunkt nur dann einblenden) */
  @Get('me') async me(@CurrentActor() a: Actor) { return { owner: await this.s.isOwner(a.userId) }; }

  @Get('channels') @RequirePermission('dashboard.view')
  async channels(@CurrentActor() a: Actor) {
    await this.s.assertOwner(a.userId);
    return this.s.channels();
  }

  @Get('channels/:id/messages') @RequirePermission('dashboard.view')
  async messages(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Query(zodBody(msgQ)) q: z.infer<typeof msgQ>) {
    await this.s.assertOwner(a.userId);
    // bewusst kein Audit-Eintrag: das Audit-Log sehen auch andere (audit.view)
    return this.s.messages(id, q);
  }

  /** Als Bot schreiben. */
  @Post('channels/:id/messages') @HttpCode(201) @RequirePermission('dashboard.view') @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 30, ttl: 60_000 } })
  async send(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Body(zodBody(sendBody)) b: z.infer<typeof sendBody>) {
    await this.s.assertOwner(a.userId);
    return this.s.send(id, b);
  }

  /** Live-Feed aller Kanäle (meldet der Bot; nur im Speicher). */
  @Get('feed') @RequirePermission('dashboard.view')
  async feed(@CurrentActor() a: Actor, @Query(zodBody(feedQ)) q: z.infer<typeof feedQ>) {
    await this.s.assertOwner(a.userId);
    return this.live.getFeed(q);
  }

  @Get('servers') @RequirePermission('dashboard.view')
  async servers(@CurrentActor() a: Actor) {
    await this.s.assertOwner(a.userId);
    return this.s.servers();
  }

  @Get('bot') @RequirePermission('dashboard.view')
  async bot(@CurrentActor() a: Actor) {
    await this.s.assertOwner(a.userId);
    return this.live.getStatus();
  }

  /** Status/Aktivität des Bots setzen (führt der Bot über die Auftragsschlange aus, bleibt nach Neustarts erhalten). */
  @Put('bot/presence') @HttpCode(202) @RequirePermission('dashboard.view')
  async presence(@CurrentActor() a: Actor, @Body(zodBody(presenceBody)) b: z.infer<typeof presenceBody>) {
    await this.s.assertOwner(a.userId);
    await runInGuild(null, async () => await this.prisma.discordOutbox.create({ data: { type: 'bot.owner.presence', channelKey: 'announcements', payload: { ...b, url: b.activity === 'streamt' ? b.url : null } } }));
    return { queued: true };
  }

  /** Bot neu starten (beendet sich; das Hosting-Startskript startet ihn nach ~10 s neu). */
  @Post('bot/restart') @HttpCode(202) @RequirePermission('dashboard.view')
  async restart(@CurrentActor() a: Actor) {
    await this.s.assertOwner(a.userId);
    await runInGuild(null, async () => await this.prisma.discordOutbox.create({ data: { type: 'bot.owner.restart', channelKey: 'announcements', payload: {} } }));
    return { queued: true };
  }

  // ---- Nachrichten verwalten ----
  @Delete('channels/:id/messages/:mid') @HttpCode(204) @RequirePermission('dashboard.view')
  async deleteMessage(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Param('mid', zodBody(sf)) mid: string) { await this.owner(a); await this.mod.deleteMessage(id, mid); }
  @Put('channels/:id/messages/:mid/pin') @HttpCode(204) @RequirePermission('dashboard.view')
  async pin(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Param('mid', zodBody(sf)) mid: string, @Body(zodBody(pinBody)) b: z.infer<typeof pinBody>) { await this.owner(a); await this.mod.pin(id, mid, b.pinned); }
  @Put('channels/:id/messages/:mid/reactions') @HttpCode(204) @RequirePermission('dashboard.view')
  async react(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Param('mid', zodBody(sf)) mid: string, @Body(zodBody(reactBody)) b: z.infer<typeof reactBody>) { await this.owner(a); await this.mod.react(id, mid, b.emoji, b.add); }
  @Patch('channels/:id/messages/:mid') @HttpCode(204) @RequirePermission('dashboard.view')
  async edit(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Param('mid', zodBody(sf)) mid: string, @Body(zodBody(editBody)) b: z.infer<typeof editBody>) { await this.owner(a); await this.mod.edit(id, mid, b.content); }

  // ---- Mitglieder & Moderation ----
  @Get('guilds/:gid/members') @RequirePermission('dashboard.view')
  async members(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Query(zodBody(membersQ)) q: z.infer<typeof membersQ>) { await this.owner(a); return this.mod.members(gid, q.q); }
  @Get('guilds/:gid/members/:uid') @RequirePermission('dashboard.view')
  async member(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string) { await this.owner(a); return this.mod.member(gid, uid); }
  @Post('guilds/:gid/members/:uid/kick') @HttpCode(204) @RequirePermission('dashboard.view')
  async kick(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string, @Body(zodBody(reasonBody)) b: z.infer<typeof reasonBody>) { await this.owner(a); await this.mod.kick(gid, uid, b.reason); }
  @Post('guilds/:gid/members/:uid/ban') @HttpCode(204) @RequirePermission('dashboard.view')
  async ban(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string, @Body(zodBody(banBody)) b: z.infer<typeof banBody>) { await this.owner(a); await this.mod.ban(gid, uid, b); }
  @Post('guilds/:gid/members/:uid/timeout') @RequirePermission('dashboard.view')
  async timeout(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string, @Body(zodBody(timeoutBody)) b: z.infer<typeof timeoutBody>) { await this.owner(a); return this.mod.timeout(gid, uid, b.minutes, b.reason); }
  @Put('guilds/:gid/members/:uid/roles/:rid') @HttpCode(204) @RequirePermission('dashboard.view')
  async addRole(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string, @Param('rid', zodBody(sf)) rid: string) { await this.owner(a); await this.mod.role(gid, uid, rid, true); }
  @Delete('guilds/:gid/members/:uid/roles/:rid') @HttpCode(204) @RequirePermission('dashboard.view')
  async removeRole(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string, @Param('rid', zodBody(sf)) rid: string) { await this.owner(a); await this.mod.role(gid, uid, rid, false); }
  @Get('guilds/:gid/bans') @RequirePermission('dashboard.view')
  async bans(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string) { await this.owner(a); return this.mod.bans(gid); }
  @Delete('guilds/:gid/bans/:uid') @HttpCode(204) @RequirePermission('dashboard.view')
  async unban(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('uid', zodBody(sf)) uid: string) { await this.owner(a); await this.mod.unban(gid, uid); }
  @Post('users/:uid/dm') @HttpCode(204) @RequirePermission('dashboard.view') @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 20, ttl: 60_000 } })
  async dm(@CurrentActor() a: Actor, @Param('uid', zodBody(sf)) uid: string, @Body(zodBody(dmBody)) b: z.infer<typeof dmBody>) { await this.owner(a); await this.mod.dm(uid, b.content); }

  /** Bot verlässt den Server – nur mit exakt eingetipptem Servernamen. */
  @Delete('guilds/:gid') @HttpCode(204) @RequirePermission('dashboard.view')
  async leave(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Body(zodBody(leaveBody)) b: z.infer<typeof leaveBody>) {
    await this.owner(a);
    const g = (await this.s.channels()).guilds.find((x) => x.id === gid);
    if (!g) throw new AppError('NOT_FOUND', 'Server nicht gefunden.');
    if (b.confirmName.trim() !== g.name.trim()) throw new AppError('VALIDATION_FAILED', 'Zur Bestätigung genau den Servernamen eintippen.');
    await this.mod.leave(gid);
  }

  // ---- Struktur: Kanäle & Rollen ----
  @Get('guilds/:gid/structure') @RequirePermission('dashboard.view')
  async structure(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string) { await this.owner(a); return this.tools.structure(gid); }
  @Post('guilds/:gid/channels') @RequirePermission('dashboard.view')
  async createChannel(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Body(zodBody(createChannelBody)) b: z.infer<typeof createChannelBody>) { await this.owner(a); return this.tools.createChannel(gid, b); }
  @Patch('guilds/:gid/channels/:cid') @HttpCode(204) @RequirePermission('dashboard.view')
  async updateChannel(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('cid', zodBody(sf)) cid: string, @Body(zodBody(updateChannelBody)) b: z.infer<typeof updateChannelBody>) { await this.owner(a); await this.tools.updateChannel(gid, cid, b); }
  @Delete('guilds/:gid/channels/:cid') @HttpCode(204) @RequirePermission('dashboard.view')
  async deleteChannel(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('cid', zodBody(sf)) cid: string) { await this.owner(a); await this.tools.deleteChannel(gid, cid); }
  @Post('guilds/:gid/roles') @RequirePermission('dashboard.view')
  async createRole(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Body(zodBody(roleBody)) b: z.infer<typeof roleBody>) { await this.owner(a); return this.tools.createRole(gid, b); }
  @Patch('guilds/:gid/roles/:rid') @HttpCode(204) @RequirePermission('dashboard.view')
  async updateRole(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('rid', zodBody(sf)) rid: string, @Body(zodBody(updateRoleBody)) b: z.infer<typeof updateRoleBody>) { await this.owner(a); await this.tools.updateRole(gid, rid, b); }
  @Delete('guilds/:gid/roles/:rid') @HttpCode(204) @RequirePermission('dashboard.view')
  async deleteRole(@CurrentActor() a: Actor, @Param('gid', zodBody(sf)) gid: string, @Param('rid', zodBody(sf)) rid: string) { await this.owner(a); await this.tools.deleteRole(gid, rid); }

  // ---- Senden ----
  @Post('broadcast') @RequirePermission('dashboard.view') @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 10, ttl: 60_000 } })
  async broadcast(@CurrentActor() a: Actor, @Body(zodBody(broadcastBody)) b: z.infer<typeof broadcastBody>) { await this.owner(a); return this.tools.broadcast(b); }

  // ---- Verlauf durchsuchen & aufräumen ----
  @Get('channels/:id/search') @RequirePermission('dashboard.view')
  async search(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Query(zodBody(searchQ)) q: z.infer<typeof searchQ>) { await this.owner(a); return this.tools.search(id, { ...q, hasAttachment: q.hasAttachment === '1' }); }
  @Post('channels/:id/purge') @RequirePermission('dashboard.view')
  async purge(@CurrentActor() a: Actor, @Param('id', zodBody(sf)) id: string, @Body(zodBody(purgeBody)) b: z.infer<typeof purgeBody>) { await this.owner(a); return this.tools.purge(id, b.ids); }

  // ---- Alarme ----
  @Get('alerts') @RequirePermission('dashboard.view')
  async alertList(@CurrentActor() a: Actor, @Query(zodBody(alertsQ)) q: z.infer<typeof alertsQ>) { await this.owner(a); return this.alerts.list(q.after); }
  @Delete('alerts') @HttpCode(204) @RequirePermission('dashboard.view')
  async alertClear(@CurrentActor() a: Actor) { await this.owner(a); this.alerts.clear(); }
  @Get('alerts/settings') @RequirePermission('dashboard.view')
  async alertSettings(@CurrentActor() a: Actor) { await this.owner(a); return this.alerts.settings(); }
  @Put('alerts/settings') @RequirePermission('dashboard.view')
  async alertSave(@CurrentActor() a: Actor, @Body(zodBody(alertsBody)) b: z.infer<typeof alertsBody>) { await this.owner(a); return this.alerts.save(b); }

  // ---- Statistik & Konsole ----
  @Get('stats') @RequirePermission('dashboard.view')
  async stats(@CurrentActor() a: Actor, @Query(zodBody(statsQ)) q: z.infer<typeof statsQ>) { await this.owner(a); return this.live.stats(q.guildId); }
  @Get('logs') @RequirePermission('dashboard.view')
  async logs(@CurrentActor() a: Actor, @Query(zodBody(logsQ)) q: z.infer<typeof logsQ>) { await this.owner(a); return this.live.logs.get(q); }

  // ───────── Premium ─────────
  @Get('premium') @RequirePermission('dashboard.view')
  async premiumOverview(@CurrentActor() a: Actor) { await this.owner(a); return this.premium.overview(); }

  /** Premium vergeben / verlängern / entziehen – für einen oder viele Server auf einmal. */
  @Put('premium/servers') @RequirePermission('dashboard.view')
  async premiumBulk(@CurrentActor() a: Actor, @Body(zodBody(premiumBulkBody)) b: z.infer<typeof premiumBulkBody>) { await this.owner(a); return this.premium.bulk(b); }

  /** Module, die nur mit Premium laufen. */
  @Put('premium/modules') @RequirePermission('dashboard.view')
  async premiumModules(@CurrentActor() a: Actor, @Body(zodBody(premiumModulesBody)) b: z.infer<typeof premiumModulesBody>) { await this.owner(a); return this.premium.setLocked(b.locked); }

  @Post('premium/codes') @HttpCode(201) @RequirePermission('dashboard.view')
  async premiumCodes(@CurrentActor() a: Actor, @Body(zodBody(premiumCodesBody)) b: z.infer<typeof premiumCodesBody>) { await this.owner(a); return this.premium.createCodes(b); }

  @Delete('premium/codes/:id') @HttpCode(204) @RequirePermission('dashboard.view')
  async premiumDeleteCode(@CurrentActor() a: Actor, @Param('id', zodBody(z.string().uuid())) id: string) { await this.owner(a); await this.premium.deleteCode(id); }

  /** Testphase und Ablauf-Erinnerungen. */
  @Put('premium/settings') @RequirePermission('dashboard.view')
  async premiumSettings(@CurrentActor() a: Actor, @Body(zodBody(premiumSettingsBody)) b: z.infer<typeof premiumSettingsBody>) { await this.owner(a); return this.premium.setSettings(b); }

  /** Erinnerungen jetzt prüfen und senden (sonst stündlich). */
  @Post('premium/remind') @HttpCode(200) @RequirePermission('dashboard.view')
  async premiumRemind(@CurrentActor() a: Actor) { await this.owner(a); return { sent: await this.premium.remindTick() }; }

  // ───────── Sperren & Wartung ─────────
  @Get('control') @RequirePermission('dashboard.view')
  async controlState(@CurrentActor() a: Actor) { await this.owner(a); return this.control.get(); }

  @Put('control/maintenance') @RequirePermission('dashboard.view')
  async maintenance(@CurrentActor() a: Actor, @Body(zodBody(maintenanceBody)) b: z.infer<typeof maintenanceBody>) { await this.owner(a); return this.control.setMaintenance(b.on, b.message); }

  @Post('control/blocks') @HttpCode(201) @RequirePermission('dashboard.view')
  async block(@CurrentActor() a: Actor, @Body(zodBody(blockBody)) b: z.infer<typeof blockBody>) { await this.owner(a); return this.control.block(b.kind, b.id, b.reason ?? null, b.name ?? null); }

  @Delete('control/blocks/:kind/:id') @RequirePermission('dashboard.view')
  async unblock(@CurrentActor() a: Actor, @Param('kind', zodBody(blockKind)) kind: 'guild' | 'user', @Param('id', zodBody(sf)) id: string) { await this.owner(a); return this.control.unblock(kind, id); }

  /** Mitteilung oben in allen Dashboards (z. B. Wartung). */
  @Put('banner') @RequirePermission('dashboard.view')
  async setBanner(@CurrentActor() a: Actor, @Body(zodBody(bannerBody)) b: z.infer<typeof bannerBody>) { await this.owner(a); return this.premium.setBanner(b); }

  @Delete('banner') @RequirePermission('dashboard.view')
  async clearBanner(@CurrentActor() a: Actor) { await this.owner(a); return this.premium.setBanner(null); }
}

const snippet = z.string().max(4000).transform((t) => t.slice(0, 2000));
const feedBody = z.object({ messages: z.array(z.object({
  id: sf, guildId: sf, guildName: z.string().max(100), channelId: sf, channelName: z.string().max(100),
  authorId: sf, authorName: z.string().max(100), authorAvatar: z.string().url().max(300).nullable().catch(null), bot: z.boolean(),
  content: snippet, attachments: z.number().int().min(0).max(100), embeds: z.number().int().min(0).max(100), createdAt: z.string().datetime(),
})).max(200) });
const statusBody = z.object({
  ready: z.boolean(), tag: z.string().max(100).nullable(), id: sf.nullable(), avatar: z.string().url().max(300).nullable().catch(null),
  wsPing: z.number().int().catch(-1), uptimeSec: z.number().int().min(0), guilds: z.number().int().min(0),
  intents: z.object({ content: z.boolean(), members: z.boolean(), presences: z.boolean() }),
  presence: z.object({ status: z.string().max(20), activity: z.string().max(30), text: z.string().max(128).nullable(), url: z.string().max(300).nullable() }).nullable().catch(null),
  memoryMb: z.number().min(0), node: z.string().max(30), standalone: z.boolean().catch(false),
});

const botLogsBody = z.object({ lines: z.array(z.object({ at: z.string().datetime(), level: z.enum(['error', 'warn', 'info']), text: z.string().max(4000) })).max(500) });

/** Dienst-Endpunkte des Bots für den Owner-Bereich (Header `Authorization: Bot <BOT_API_TOKEN>`). */
@ApiTags('bot')
@Controller('bot/owner')
export class OwnerBotController {
  constructor(private readonly live: OwnerLiveService, private readonly alerts: OwnerAlertsService, private readonly control: OwnerControlService) {}
  /** Sperren & Wartung (fragt der Bot alle 30 s ab). */
  @BotService() @Get('state') state() { return this.control.botState(); }
  @BotService() @Put('feed') @HttpCode(204) async feed(@Body(zodBody(feedBody)) b: z.infer<typeof feedBody>) { this.live.addMessages(b.messages); await this.alerts.check(b.messages).catch(() => undefined); }
  @BotService() @Put('status') @HttpCode(204) status(@Body(zodBody(statusBody)) b: z.infer<typeof statusBody>) { this.live.setStatus(b); }
  /** Log-Zeilen des Bots für die Owner-Konsole (werden hier noch einmal geschwärzt). */
  @BotService() @Put('logs') @HttpCode(204) logs(@Body(zodBody(botLogsBody)) b: z.infer<typeof botLogsBody>) { for (const l of b.lines) this.live.logs.add('bot', l.text, l.level, l.at); }
}

/** Premium-Stand des gewählten Servers (Dashboard + `/premium`), Code einlösen, Mitteilung des Owners. */
@ApiTags('premium')
@Controller('premium')
export class PremiumController {
  constructor(private readonly premium: OwnerPremiumService) {}
  @Get('status') @RequirePermission('dashboard.view') status() { return this.premium.status(); }
  @Post('trial') @HttpCode(200) @RequirePermission('modules.manage') @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 5, ttl: 60_000 } })
  trial(@CurrentActor() a: Actor) { return this.premium.startTrial(a); }
  @Get('banner') async banner() { return { banner: await this.premium.banner() }; }
  @Post('redeem') @HttpCode(200) @RequirePermission('modules.manage') @Throttle({ default: { limit: process.env.NODE_ENV === 'test' ? 10_000 : 10, ttl: 60_000 } })
  redeem(@CurrentActor() a: Actor, @Body(zodBody(redeemBody)) b: z.infer<typeof redeemBody>) { return this.premium.redeem(a, b.code); }
}
