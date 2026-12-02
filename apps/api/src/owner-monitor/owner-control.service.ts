import { Injectable } from '@nestjs/common';
import type { OwnerControlState } from '@enrp/shared';
import { AuthorizationService } from '../authz/authorization.service';
import { AppError } from '../common/errors';
import { runInGuild } from '../common/guild-context';
import { DiscordService } from '../discord/discord.service';
import { PrismaService } from '../prisma/prisma.service';
import { readControl, writeControl, type ControlData } from './control-store';
import { OwnerMonitorService } from './owner-monitor.service';

/**
 * Sperren & Wartung (nur Bot-Owner): Discord-Server und -Nutzer sperren, Wartungsmodus für den Bot.
 * Gesperrt heißt: API verweigert alles (zentral im AuthorizationService), der Bot antwortet nur noch mit einem Hinweis
 * und verlässt gesperrte Server. Der Owner selbst kann nie gesperrt werden.
 */
@Injectable()
export class OwnerControlService {
  constructor(private readonly prisma: PrismaService, private readonly authz: AuthorizationService, private readonly owner: OwnerMonitorService, private readonly discord: DiscordService) {}

  private async save(d: ControlData) {
    await writeControl(this.prisma, d);
    this.authz.invalidate();
  }

  async get() {
    const d = await readControl(this.prisma, true);
    const links = await this.prisma.discordLink.findMany({ where: { discordId: { in: d.blockedUsers.map((u) => u.id) } }, select: { discordId: true, userId: true } });
    const users = await this.prisma.user.findMany({ where: { id: { in: links.map((l) => l.userId) } }, select: { id: true, displayName: true, username: true } });
    const account = (id: string) => { const l = links.find((x) => x.discordId === id); const u = l && users.find((x) => x.id === l.userId); return u ? { displayName: u.displayName, username: u.username } : null; };
    return { ...d, blockedUsers: d.blockedUsers.map((u) => ({ ...u, account: account(u.id) })) };
  }

  async setMaintenance(on: boolean, message: string) {
    const d = await readControl(this.prisma, true);
    d.maintenance = { on, message, since: on ? (d.maintenance.on ? d.maintenance.since : new Date().toISOString()) : null };
    await this.save(d);
    return d.maintenance;
  }

  private async guildName(id: string): Promise<string | null> {
    const row = await this.prisma.discordServer.findUnique({ where: { guildId: id }, select: { name: true } });
    if (row) return row.name;
    const known = await runInGuild(null, async () => await this.discord.guilds()).catch(() => []);
    return known.find((g) => g.id === id)?.name ?? null;
  }

  async block(kind: 'guild' | 'user', id: string, reason: string | null, name: string | null) {
    const ownerId = await this.owner.ownerDiscordId();
    if (kind === 'user' && id === ownerId) throw new AppError('VALIDATION_FAILED', 'Dich selbst kannst du nicht sperren.');
    const d = await readControl(this.prisma, true);
    const list = kind === 'guild' ? d.blockedGuilds : d.blockedUsers;
    if (list.some((e) => e.id === id)) throw new AppError('CONFLICT', 'Schon gesperrt.');
    list.push({ id, name: name ?? (kind === 'guild' ? await this.guildName(id) : null), reason, at: new Date().toISOString() });
    await this.save(d);
    if (kind === 'user') {
      // laufende Dashboard-Sitzungen des verknüpften Kontos beenden
      const link = await this.prisma.discordLink.findUnique({ where: { discordId: id }, select: { userId: true } });
      if (link) await this.prisma.session.updateMany({ where: { userId: link.userId, revokedAt: null }, data: { revokedAt: new Date() } });
    }
    return this.get();
  }

  async unblock(kind: 'guild' | 'user', id: string) {
    const d = await readControl(this.prisma, true);
    const before = d.blockedGuilds.length + d.blockedUsers.length;
    if (kind === 'guild') d.blockedGuilds = d.blockedGuilds.filter((e) => e.id !== id);
    else d.blockedUsers = d.blockedUsers.filter((e) => e.id !== id);
    if (d.blockedGuilds.length + d.blockedUsers.length === before) throw new AppError('NOT_FOUND', 'Nicht gesperrt.');
    await this.save(d);
    return this.get();
  }

  /** Für den Bot (alle 30 s): Owner-ID, Wartung, gesperrte Server und Nutzer. */
  async botState(): Promise<OwnerControlState> {
    const d = await readControl(this.prisma);
    return { ownerId: await this.owner.ownerDiscordId(), maintenance: { on: d.maintenance.on, message: d.maintenance.message }, blockedGuilds: d.blockedGuilds.map((e) => e.id), blockedUsers: d.blockedUsers.map((e) => e.id) };
  }
}
