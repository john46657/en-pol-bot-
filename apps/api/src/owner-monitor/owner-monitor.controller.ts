import { Body, Controller, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import { BotService, CurrentActor, RequirePermission } from '../authz/decorators';
import type { Actor } from '../audit/audit.service';
import { runInGuild } from '../common/guild-context';
import { zodBody } from '../common/zod.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerLiveService } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';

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

/** Owner-Bereich: alle Kanäle, Live-Feed, Server, Bot. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Bot-Owner ist. */
@ApiTags('owner')
@Controller('owner')
export class OwnerMonitorController {
  constructor(private readonly s: OwnerMonitorService, private readonly live: OwnerLiveService, private readonly prisma: PrismaService) {}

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

/** Dienst-Endpunkte des Bots für den Owner-Bereich (Header `Authorization: Bot <BOT_API_TOKEN>`). */
@ApiTags('bot')
@Controller('bot/owner')
export class OwnerBotController {
  constructor(private readonly live: OwnerLiveService) {}
  @BotService() @Put('feed') @HttpCode(204) feed(@Body(zodBody(feedBody)) b: z.infer<typeof feedBody>) { this.live.addMessages(b.messages); }
  @BotService() @Put('status') @HttpCode(204) status(@Body(zodBody(statusBody)) b: z.infer<typeof statusBody>) { this.live.setStatus(b); }
}
