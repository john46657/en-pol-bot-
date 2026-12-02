import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  extendPremium, generatePremiumCode, isPremiumActive, maskPremiumCode, moduleDef, normalizePremiumCode, parsePremiumConfig,
  PREMIUM_ELIGIBLE_MODULES, PREMIUM_EXTRAS, PREMIUM_LIMIT_LABEL, premiumDaysLeft, premiumDurationText, type PremiumConfig,
} from '@enrp/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService, type Actor } from '../audit/audit.service';
import { AuthorizationService, PREMIUM_CONFIG_KEY } from '../authz/authorization.service';
import { AppError } from '../common/errors';

const DAY = 86_400_000;
const hashCode = (code: string) => createHash('sha256').update(code).digest('hex');
const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

export interface CreateCodes { count: number; days: number | null; maxUses: number; validDays: number | null; note: string | null }

/**
 * Premium-Abo je Discord-Server: Konfiguration (Owner), Vergabe/Entzug (Owner), Codes (Owner erzeugt, Server-Admins lösen ein)
 * und der Status für das Dashboard/den Bot. Die eigentliche Sperre der Module macht der AuthorizationService.
 */
@Injectable()
export class PremiumService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService, private readonly authz: AuthorizationService) {}

  async config(): Promise<PremiumConfig> {
    const row = await this.prisma.systemSetting.findUnique({ where: { key: PREMIUM_CONFIG_KEY } });
    return parsePremiumConfig(row?.value);
  }

  async setConfig(actor: Actor, input: Omit<PremiumConfig, 'extras' | 'freeLimits'> & Partial<Pick<PremiumConfig, 'extras' | 'freeLimits'>>) {
    const before = await this.config();
    const unknown = input.modules.filter((m) => !PREMIUM_ELIGIBLE_MODULES.includes(m));
    if (unknown.length) throw new AppError('VALIDATION_FAILED', `Diese Module können nicht Premium sein: ${unknown.join(', ')}`);
    const next = parsePremiumConfig(input);
    await this.prisma.systemSetting.upsert({ where: { key: PREMIUM_CONFIG_KEY }, create: { key: PREMIUM_CONFIG_KEY, value: next as unknown as Prisma.InputJsonValue }, update: { value: next as unknown as Prisma.InputJsonValue } });
    await this.audit.record(actor, { action: 'premium.config', module: 'premium', entityType: 'SystemSetting', entityId: PREMIUM_CONFIG_KEY, before, after: next, serverId: null });
    this.authz.invalidate();
    return next;
  }

  // ───────── Owner: Übersicht ─────────
  async overview() {
    const now = new Date();
    const [config, servers, codes, redemptions] = await Promise.all([
      this.config(),
      this.prisma.discordServer.findMany({ where: { archivedAt: null }, select: { id: true, guildId: true, name: true, status: true, premium: true }, orderBy: { name: 'asc' } }),
      this.prisma.premiumCode.findMany({ orderBy: { createdAt: 'desc' }, take: 200 }),
      this.prisma.premiumRedemption.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { server: { select: { name: true, guildId: true } }, code: { select: { last4: true } } } }),
    ]);
    return {
      config,
      eligibleModules: PREMIUM_ELIGIBLE_MODULES.map((k) => ({ key: k, name: moduleDef(k)?.name ?? k })),
      extras: PREMIUM_EXTRAS,
      limitLabels: PREMIUM_LIMIT_LABEL,
      servers: servers.map((s) => ({
        id: s.id, guildId: s.guildId, name: s.name, status: s.status,
        active: isPremiumActive(s.premium, now), expiresAt: s.premium ? iso(s.premium.expiresAt) : null, hadPremium: !!s.premium,
        permanent: !!s.premium && s.premium.expiresAt === null, daysLeft: s.premium ? premiumDaysLeft(s.premium, now) : 0,
        source: s.premium?.source ?? null, note: s.premium?.note ?? null,
      })),
      codes: codes.map((c) => this.codeView(c, now)),
      redemptions: redemptions.map((r) => ({ id: r.id, at: r.createdAt.toISOString(), server: r.server.name, guildId: r.server.guildId, code: maskPremiumCode(r.code.last4), afterUntil: iso(r.afterUntil) })),
    };
  }

  private codeView(c: { id: string; last4: string; days: number | null; maxUses: number; uses: number; validUntil: Date | null; note: string | null; revokedAt: Date | null; createdAt: Date }, now = new Date()) {
    const state = c.revokedAt ? 'REVOKED' : c.uses >= c.maxUses ? 'USED' : c.validUntil && c.validUntil <= now ? 'EXPIRED' : 'OPEN';
    return { id: c.id, code: maskPremiumCode(c.last4), days: c.days, duration: premiumDurationText(c.days), maxUses: c.maxUses, uses: c.uses, validUntil: iso(c.validUntil), note: c.note, createdAt: c.createdAt.toISOString(), state };
  }

  private async serverById(serverId: string) {
    const s = await this.prisma.discordServer.findUnique({ where: { id: serverId }, include: { premium: true } });
    if (!s) throw new AppError('NOT_FOUND', 'Server nicht gefunden.');
    return s;
  }

  // ───────── Owner: Vergabe ─────────
  /** Premium vergeben bzw. verlängern (`days: null` = dauerhaft). Läuft Premium noch, wird ab dem bisherigen Ende verlängert. */
  async grant(actor: Actor, serverId: string, days: number | null, note: string | null) {
    const s = await this.serverById(serverId);
    const next = extendPremium(s.premium, days);
    if ('error' in next) throw new AppError('CONFLICT', next.error);
    const saved = await this.prisma.serverPremium.upsert({
      where: { serverId },
      create: { serverId, expiresAt: next.expiresAt, source: 'OWNER', note, updatedById: actor.userId },
      update: { expiresAt: next.expiresAt, source: 'OWNER', ...(note !== null ? { note } : {}), updatedById: actor.userId },
    });
    await this.audit.record(actor, { action: 'premium.grant', module: 'premium', entityType: 'ServerPremium', entityId: s.guildId, serverId: s.guildId, before: { expiresAt: iso(s.premium?.expiresAt) }, after: { expiresAt: iso(saved.expiresAt), days } });
    this.authz.invalidate();
    return { expiresAt: iso(saved.expiresAt), active: true };
  }

  /** Premium sofort beenden (Daten bleiben; Premium-Module sind danach gesperrt, falls die Sperre aktiv ist). */
  async revoke(actor: Actor, serverId: string) {
    const s = await this.serverById(serverId);
    if (!s.premium || !isPremiumActive(s.premium)) throw new AppError('CONFLICT', 'Dieser Server hat kein aktives Premium.');
    const now = new Date();
    await this.prisma.serverPremium.update({ where: { serverId }, data: { expiresAt: now, updatedById: actor.userId } });
    await this.audit.record(actor, { action: 'premium.revoke', module: 'premium', entityType: 'ServerPremium', entityId: s.guildId, serverId: s.guildId, before: { expiresAt: iso(s.premium.expiresAt) }, after: { expiresAt: iso(now) } });
    this.authz.invalidate();
    return { active: false };
  }

  // ───────── Owner: Codes ─────────
  /** Codes erzeugen. Klartext NUR in dieser Antwort – gespeichert wird der Hash. */
  async createCodes(actor: Actor, b: CreateCodes) {
    const validUntil = b.validDays ? new Date(Date.now() + b.validDays * DAY) : null;
    const created: { id: string; code: string }[] = [];
    for (let i = 0; i < b.count; i++) {
      for (let attempt = 0; ; attempt++) {
        const code = generatePremiumCode((n) => randomBytes(n));
        try {
          const row = await this.prisma.premiumCode.create({ data: { codeHash: hashCode(code), last4: code.slice(-4), days: b.days, maxUses: b.maxUses, validUntil, note: b.note, createdById: actor.userId } });
          created.push({ id: row.id, code });
          break;
        } catch (e) {
          // extrem unwahrscheinliche Kollision → neuer Code
          if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') || attempt >= 3) throw e;
        }
      }
    }
    await this.audit.record(actor, { action: 'premium.codes.create', module: 'premium', entityType: 'PremiumCode', entityId: created.map((c) => c.id).join(',').slice(0, 190), serverId: null, after: { count: b.count, days: b.days, maxUses: b.maxUses, validUntil: iso(validUntil), note: b.note, codes: created.map((c) => maskPremiumCode(c.code.slice(-4))) } });
    return { codes: created.map((c) => c.code), duration: premiumDurationText(b.days), validUntil: iso(validUntil) };
  }

  async revokeCode(actor: Actor, id: string) {
    const c = await this.prisma.premiumCode.findUnique({ where: { id } });
    if (!c) throw new AppError('NOT_FOUND', 'Code nicht gefunden.');
    if (c.revokedAt) return this.codeView(c);
    const saved = await this.prisma.premiumCode.update({ where: { id }, data: { revokedAt: new Date() } });
    await this.audit.record(actor, { action: 'premium.codes.revoke', module: 'premium', entityType: 'PremiumCode', entityId: id, serverId: null, after: { code: maskPremiumCode(c.last4) } });
    return this.codeView(saved);
  }

  // ───────── Server: Status + Einlösen ─────────
  private async serverByGuild(actor: Actor, guildId: string | null, permission: string) {
    if (!guildId) throw new AppError('VALIDATION_FAILED', 'Bitte oben zuerst einen Server wählen.');
    await this.authz.assert(actor.userId!, guildId, permission, {}, { requestId: actor.requestId });
    const s = await this.prisma.discordServer.findUnique({ where: { guildId }, include: { premium: true } });
    if (!s || s.archivedAt) throw new AppError('NOT_FOUND', 'Dieser Discord-Server ist nicht registriert.');
    return s;
  }

  /** Premium-Status des gewählten Servers (für alle Mitglieder sichtbar). */
  async status(actor: Actor, guildId: string | null) {
    const s = await this.serverByGuild(actor, guildId, 'dashboard.view');
    const config = await this.config();
    const now = new Date();
    const active = isPremiumActive(s.premium, now);
    const daysLeft = s.premium ? premiumDaysLeft(s.premium, now) : 0;
    const locked = [...(await this.authz.premiumLocked(s.id))];
    const blocked = await this.authz.premiumBlockedExtras(s.guildId);
    return {
      guildId: s.guildId, server: s.name, active, permanent: active && s.premium?.expiresAt === null,
      expiresAt: s.premium ? iso(s.premium.expiresAt) : null, daysLeft,
      /** Hinweis „läuft bald ab“ anzeigen? */
      expiringSoon: active && daysLeft !== null && config.remindDays > 0 && daysLeft <= config.remindDays,
      enforced: config.enabled,
      modules: config.modules.map((k) => ({ key: k, name: moduleDef(k)?.name ?? k, locked: locked.includes(k) })),
      /** Extras nur mit Premium (je Extra: fehlt es diesem Server gerade?) */
      extras: config.extras.map((k) => ({ key: k, name: PREMIUM_EXTRAS.find((e) => e.key === k)!.name, description: PREMIUM_EXTRAS.find((e) => e.key === k)!.description, locked: blocked.has(k) })),
      /** Grenzen ohne Premium (nur wenn das Extra „Höhere Grenzen“ gilt) */
      freeLimits: config.extras.includes('limits') ? Object.entries(config.freeLimits).map(([k, v]) => ({ key: k, label: PREMIUM_LIMIT_LABEL[k as keyof typeof PREMIUM_LIMIT_LABEL], max: v })) : [],
      info: config.info, link: config.link,
    };
  }

  /** Code auf dem Server einlösen (Recht `modules.manage` auf genau diesem Server). Sicher gegen gleichzeitiges Einlösen. */
  async redeem(actor: Actor, guildId: string | null, raw: string) {
    const s = await this.serverByGuild(actor, guildId, 'modules.manage');
    const code = normalizePremiumCode(raw);
    const fail = async (msg: string) => {
      await this.audit.record(actor, { action: 'premium.redeem', module: 'premium', entityType: 'PremiumCode', entityId: code ? code.slice(-4) : 'ungültig', serverId: s.guildId, result: 'FAILED', reason: msg });
      return new AppError('VALIDATION_FAILED', msg);
    };
    if (!code) throw await fail('Das ist kein gültiger Premium-Code (Format: PREM-XXXX-XXXX-XXXX).');
    const result = await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`premium:${s.id}`}))`;
      const c = await tx.premiumCode.findUnique({ where: { codeHash: hashCode(code) } });
      const now = new Date();
      if (!c || c.revokedAt) return { error: 'Diesen Premium-Code gibt es nicht oder er wurde gesperrt.' };
      if (c.validUntil && c.validUntil <= now) return { error: 'Dieser Premium-Code ist abgelaufen.' };
      if (await tx.premiumRedemption.findUnique({ where: { codeId_serverId: { codeId: c.id, serverId: s.id } } })) return { error: 'Dieser Code wurde auf diesem Server schon eingelöst.' };
      const current = await tx.serverPremium.findUnique({ where: { serverId: s.id } });
      const next = extendPremium(current, c.days, now);
      if ('error' in next) return { error: next.error };
      // Nutzung nur zählen, solange noch frei (gleichzeitige Einlösungen auf verschiedenen Servern)
      const used = await tx.premiumCode.updateMany({ where: { id: c.id, uses: { lt: c.maxUses }, revokedAt: null }, data: { uses: { increment: 1 } } });
      if (!used.count) return { error: 'Dieser Premium-Code wurde bereits vollständig eingelöst.' };
      await tx.serverPremium.upsert({
        where: { serverId: s.id },
        create: { serverId: s.id, expiresAt: next.expiresAt, source: 'CODE', updatedById: actor.userId },
        update: { expiresAt: next.expiresAt, source: 'CODE', updatedById: actor.userId },
      });
      await tx.premiumRedemption.create({ data: { codeId: c.id, serverId: s.id, userId: actor.userId, beforeUntil: current?.expiresAt ?? null, afterUntil: next.expiresAt } });
      await this.audit.record(actor, { action: 'premium.redeem', module: 'premium', entityType: 'PremiumCode', entityId: c.id, serverId: s.guildId, before: { expiresAt: iso(current?.expiresAt) }, after: { expiresAt: iso(next.expiresAt), days: c.days } }, tx);
      return { expiresAt: next.expiresAt, days: c.days };
    });
    if ('error' in result) throw await fail(result.error!);
    this.authz.invalidate();
    return { ok: true, expiresAt: iso(result.expiresAt), permanent: result.expiresAt === null, added: premiumDurationText(result.days) };
  }
}
