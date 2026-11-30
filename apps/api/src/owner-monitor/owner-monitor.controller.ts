import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CurrentActor, RequirePermission } from '../authz/decorators';
import type { Actor } from '../audit/audit.service';
import { zodBody } from '../common/zod.pipe';
import { OwnerMonitorService } from './owner-monitor.service';

const sf = z.string().regex(/^\d{15,25}$/);
const msgQ = z.object({ before: sf.optional(), after: sf.optional(), limit: z.coerce.number().int().min(1).max(100).default(50) });

/** Owner-Seite: alle Kanäle + was geschrieben wird. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Owner ist. */
@ApiTags('owner')
@Controller('owner')
export class OwnerMonitorController {
  constructor(private readonly s: OwnerMonitorService) {}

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
}
