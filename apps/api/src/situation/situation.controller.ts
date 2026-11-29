import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CurrentActor, RequirePermission } from '../authz/decorators';
import type { Actor } from '../audit/audit.service';
import { zodBody } from '../common/zod.pipe';
import { SituationService } from './situation.service';

@ApiTags('situation')
@Controller('situation')
export class SituationController {
  constructor(private readonly s: SituationService) {}
  @Get() @RequirePermission('situation.view') overview(@CurrentActor() a: Actor) { return this.s.overview(a); }
  @Get('reports') @RequirePermission('situation.view') reports() { return this.s.listReports(); }
  @Get('reports/:id') @RequirePermission('situation.view') report(@Param('id', ParseUUIDPipe) id: string) { return this.s.getReport(id); }
  @Post('reports') @RequirePermission('situation.create')
  create(@CurrentActor() a: Actor, @Body(zodBody(z.object({ note: z.string().trim().max(2000).nullish(), ai: z.boolean().optional() }))) b: { note?: string | null; ai?: boolean }) { return this.s.createReport(a, b.note ?? null, !!b.ai); }
  /** KI-Lageeinschätzung: Status und letzte Einschätzung (ohne KI-Aufruf) */
  @Get('ai') @RequirePermission('situation.view') ai() { return this.s.aiState(); }
  /** KI-Lageeinschätzung erstellen (frisches Ergebnis wird bis 2 Min. wiederverwendet, `force` erzwingt neu) */
  @Post('ai') @HttpCode(200) @RequirePermission('situation.view')
  aiBriefing(@CurrentActor() a: Actor, @Body(zodBody(z.object({ force: z.boolean().optional() }))) b: { force?: boolean }) { return this.s.aiBriefing(a, { force: !!b.force }); }
}
