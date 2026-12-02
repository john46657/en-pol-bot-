import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { PREMIUM_EXTRA_KEYS, PREMIUM_INFO_MAX, PREMIUM_MAX_CODES_PER_BATCH, PREMIUM_MAX_DAYS, type PremiumExtraKey } from '@enrp/shared';
import { CurrentActor, RequirePermission, ServiceAuthorized } from '../authz/decorators';
import type { Actor } from '../audit/audit.service';
import { targetGuild } from '../common/guild-context';
import { zodBody } from '../common/zod.pipe';
import { OwnerMonitorService } from '../owner-monitor/owner-monitor.service';
import { PremiumService } from './premium.service';

const days = z.number().int().min(1, 'Mindestens 1 Tag.').max(PREMIUM_MAX_DAYS, `Höchstens ${PREMIUM_MAX_DAYS} Tage.`).nullable();
const note = z.string().trim().max(200).nullable().optional().transform((v) => v || null);
const configBody = z.object({
  enabled: z.boolean(),
  modules: z.array(z.string().max(40)).max(50),
  info: z.string().trim().max(PREMIUM_INFO_MAX).nullable().optional().transform((v) => v || null),
  link: z.string().trim().max(300).regex(/^https:\/\//, 'Nur https-Links.').nullable().optional().or(z.literal('')).transform((v) => v || null),
  remindDays: z.number().int().min(0).max(60),
  extras: z.array(z.string().refine((e): e is PremiumExtraKey => (PREMIUM_EXTRA_KEYS as readonly string[]).includes(e), 'Unbekanntes Extra.')).max(20).transform((a) => a as PremiumExtraKey[]).optional(),
  freeLimits: z.object({ ticketPanels: z.number().int().min(0).max(1000), ticketCategories: z.number().int().min(0).max(1000), mbTemplates: z.number().int().min(0).max(1000) }).strict().optional(),
}).strict();
const grantBody = z.object({ days, note }).strict();
const codesBody = z.object({
  count: z.number().int().min(1).max(PREMIUM_MAX_CODES_PER_BATCH, `Höchstens ${PREMIUM_MAX_CODES_PER_BATCH} Codes auf einmal.`),
  days, maxUses: z.number().int().min(1).max(1000), validDays: z.number().int().min(1).max(PREMIUM_MAX_DAYS).nullable(), note,
}).strict();
const sf = z.string().regex(/^\d{15,25}$/);
const redeemBody = z.object({ code: z.string().trim().min(1, 'Code fehlt.').max(40), guildId: sf.optional() }).strict();
const statusQ = z.object({ guildId: sf.optional() });

/** Owner-Bereich → Premium: Konfiguration, Vergabe je Server, Codes. Jeder Endpunkt prüft, dass der Aufrufer der Bot-Owner ist (sonst 404). */
@ApiTags('owner')
@Controller('owner/premium')
export class OwnerPremiumController {
  constructor(private readonly s: PremiumService, private readonly owner: OwnerMonitorService) {}
  @Get() @RequirePermission('dashboard.view') async overview(@CurrentActor() a: Actor) { await this.owner.assertOwner(a.userId); return this.s.overview(); }
  @Put('config') @RequirePermission('dashboard.view') async config(@CurrentActor() a: Actor, @Body(zodBody(configBody)) b: z.infer<typeof configBody>) { await this.owner.assertOwner(a.userId); return this.s.setConfig(a, b); }
  @Post('servers/:serverId') @RequirePermission('dashboard.view') async grant(@CurrentActor() a: Actor, @Param('serverId', ParseUUIDPipe) id: string, @Body(zodBody(grantBody)) b: z.infer<typeof grantBody>) { await this.owner.assertOwner(a.userId); return this.s.grant(a, id, b.days, b.note); }
  @Delete('servers/:serverId') @RequirePermission('dashboard.view') async revoke(@CurrentActor() a: Actor, @Param('serverId', ParseUUIDPipe) id: string) { await this.owner.assertOwner(a.userId); return this.s.revoke(a, id); }
  @Post('codes') @RequirePermission('dashboard.view') async codes(@CurrentActor() a: Actor, @Body(zodBody(codesBody)) b: z.infer<typeof codesBody>) { await this.owner.assertOwner(a.userId); return this.s.createCodes(a, b); }
  @Delete('codes/:id') @RequirePermission('dashboard.view') async revokeCode(@CurrentActor() a: Actor, @Param('id', ParseUUIDPipe) id: string) { await this.owner.assertOwner(a.userId); return this.s.revokeCode(a, id); }
}

/**
 * Premium eines Servers (Header `X-Guild-Id` bzw. `guildId` ohne gewählten Server; auch vom Bot): Status für Mitglieder,
 * Einlösen mit `modules.manage` – beides prüft der Service gegen GENAU diesen Server.
 */
@ApiTags('premium')
@ServiceAuthorized()
@Controller('premium')
export class PremiumController {
  constructor(private readonly s: PremiumService) {}
  @Get() status(@CurrentActor() a: Actor, @Query(zodBody(statusQ)) q: z.infer<typeof statusQ>) { return this.s.status(a, targetGuild(q.guildId)); }
  @Post('redeem') redeem(@CurrentActor() a: Actor, @Body(zodBody(redeemBody)) b: z.infer<typeof redeemBody>) { return this.s.redeem(a, targetGuild(b.guildId), b.code); }
}
