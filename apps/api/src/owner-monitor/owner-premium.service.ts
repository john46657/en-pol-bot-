import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { extendPremium, LOCKABLE_MODULES, PREMIUM_REMINDER_LABEL, premiumReminderStage, normalizePremiumCode, PREMIUM_TIER_LABEL, premiumLockedModules, premiumRank, premiumState, type PremiumGrant, type PremiumTier } from '@enrp/shared';
import { AuthorizationService } from '../authz/authorization.service';
import { AuditService, type Actor } from '../audit/audit.service';
import { AppError } from '../common/errors';
import { currentGuild, runInGuild } from '../common/guild-context';
import { PrismaService } from '../prisma/prisma.service';
import { loadEnv } from '../config/env';
import { discord } from './discord-rest';
import { OwnerMonitorService } from './owner-monitor.service';
import { invalidatePremium, readPremium, writePremium, type PremiumData, type PremiumHistory } from './premium-store';

export interface BulkPremium { guildIds: string[]; action: 'grant' | 'extend' | 'revoke'; tier?: PremiumTier; days: number | null; note?: string | null }
export interface Banner { text: string; level: 'info' | 'warning' | 'danger'; until: string | null; updatedAt: string }

const BANNER_KEY = 'owner.banner';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O/1/I
const SOON_DAYS = 7;
const hash = (code: string) => createHash('sha256').update(normalizePremiumCode(code)).digest('hex');

function newCode(): string {
  const bytes = randomBytes(12);
  const chars = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('');
  return `PREM-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

/**
 * Server-Premium (nur Bot-Owner): Premium je Server vergeben/verlängern/entziehen (auch für viele auf einmal), Module nur für
 * Premium freigeben, Gutschein-Codes, Verlauf und eine Mitteilung in allen Dashboards. Server-Admins sehen nur ihren Stand
 * und lösen Codes ein. Ohne gesperrte Module ändert Premium an den Funktionen nichts.
 */
@Injectable()
export class OwnerPremiumService implements OnModuleInit, OnModuleDestroy {
  private bannerCache: { at: number; banner: Banner | null } | null = null;
  private timer: NodeJS.Timeout | null = null;
  private readonly env = loadEnv();
  private readonly log = new Logger('OwnerPremium');
  constructor(private readonly prisma: PrismaService, private readonly authz: AuthorizationService, private readonly audit: AuditService, private readonly owner: OwnerMonitorService) {}

  /** Ablauf-Erinnerungen: kurz nach dem Start und dann stündlich (nicht in Tests). */
  onModuleInit() {
    if (process.env.NODE_ENV === 'test') return;
    const run = () => void this.remindTick().catch((e) => this.log.warn(`Erinnerungen: ${e instanceof Error ? e.message : e}`));
    setTimeout(run, 60_000).unref();
    this.timer = setInterval(run, 3_600_000);
    this.timer.unref();
  }
  onModuleDestroy() { if (this.timer) clearInterval(this.timer); }

  private async names(): Promise<Map<string, string>> {
    const rows = await this.prisma.discordServer.findMany({ select: { guildId: true, name: true } });
    return new Map(rows.map((r) => [r.guildId, r.name]));
  }

  private async save(d: PremiumData) {
    await writePremium(this.prisma, d);
    this.authz.invalidate();
  }

  // Owner-Aktionen bewusst ohne Audit-Eintrag: das Audit-Log sehen auch andere (audit.view)

  /** Owner-Übersicht: alle Server mit Premium-Stand, gesperrte Module, Codes (ohne Klartext), Verlauf. */
  async overview() {
    const d = await readPremium(this.prisma, true);
    const now = new Date();
    const rows = await this.prisma.discordServer.findMany({
      where: { archivedAt: null }, orderBy: { name: 'asc' },
      select: { guildId: true, name: true, status: true, createdAt: true, _count: { select: { memberships: { where: { status: 'MEMBER' } } } }, modules: { where: { enabled: false }, select: { moduleKey: true } } },
    });
    const known = new Set(rows.map((r) => r.guildId));
    const servers = [
      ...rows.map((r) => ({ guildId: r.guildId, name: r.name, status: r.status, registeredAt: r.createdAt.toISOString(), members: r._count.memberships, modulesOff: r.modules.map((m) => m.moduleKey), registered: true })),
      // Premium für Server, die (noch) nicht registriert oder archiviert sind
      ...Object.keys(d.servers).filter((g) => !known.has(g)).map((g) => ({ guildId: g, name: [...d.history].reverse().find((h) => h.guildId === g)?.name ?? 'Unbekannter Server', status: 'UNKNOWN', registeredAt: null, members: 0, modulesOff: [], registered: false })),
    ].map((s) => {
      const grant = d.servers[s.guildId] ?? null;
      const state = premiumState(grant, now);
      return { ...s, grant, state, soon: state.active && state.daysLeft !== null && state.daysLeft <= SOON_DAYS, locked: premiumLockedModules(d.locked, state) };
    });
    return {
      servers,
      locked: d.locked,
      trial: d.trial, remind: d.remind, trialsUsed: Object.keys(d.trials).length,
      modules: LOCKABLE_MODULES.map((m) => ({ key: m.key, name: m.name, description: m.description })),
      codes: d.codes.map(({ hash: _h, ...c }) => c).reverse(),
      history: [...d.history].reverse().slice(0, 200),
      summary: { active: servers.filter((s) => s.state.active).length, soon: servers.filter((s) => s.soon).length, expired: servers.filter((s) => s.state.expired).length, openCodes: d.codes.filter((c) => !c.usedAt).length },
    };
  }

  /** Premium für mehrere Server auf einmal vergeben, verlängern oder entziehen. */
  async bulk(b: BulkPremium) {
    const d = await readPremium(this.prisma, true);
    const names = await this.names();
    const now = new Date();
    const results: { guildId: string; ok: boolean; message?: string }[] = [];
    for (const guildId of [...new Set(b.guildIds)]) {
      const name = names.get(guildId) ?? [...d.history].reverse().find((h) => h.guildId === guildId)?.name ?? guildId;
      const cur = d.servers[guildId];
      const state = premiumState(cur, now);
      if (b.action === 'revoke') {
        if (!cur) { results.push({ guildId, ok: false, message: 'Hat kein Premium.' }); continue; }
        delete d.servers[guildId];
        d.history.push({ at: now.toISOString(), guildId, name, action: 'revoke', tier: null, expiresAt: null, note: b.note ?? null, by: 'owner' });
      } else if (b.action === 'extend') {
        if (!cur) { results.push({ guildId, ok: false, message: 'Hat kein Premium – erst vergeben.' }); continue; }
        const g: PremiumGrant = { ...cur, tier: b.tier ?? cur.tier, since: state.active ? cur.since : now.toISOString(), expiresAt: extendPremium(cur.expiresAt, b.days, now, state.active), note: b.note ?? cur.note };
        d.servers[guildId] = g;
        d.history.push({ at: now.toISOString(), guildId, name, action: 'extend', tier: g.tier, expiresAt: g.expiresAt, note: b.note ?? null, by: 'owner' });
      } else {
        if (!b.tier) throw new AppError('VALIDATION_FAILED', 'Stufe fehlt.');
        const g: PremiumGrant = { tier: b.tier, since: state.active && cur ? cur.since : now.toISOString(), expiresAt: b.days === null ? null : new Date(now.getTime() + b.days * 86_400_000).toISOString(), note: b.note ?? null, source: 'owner' };
        d.servers[guildId] = g;
        d.history.push({ at: now.toISOString(), guildId, name, action: 'grant', tier: g.tier, expiresAt: g.expiresAt, note: b.note ?? null, by: 'owner' });
      }
      results.push({ guildId, ok: true });
    }
    await this.save(d);
    return { results };
  }

  /** Testphase (Tage, 0 = aus; Stufe) und Ablauf-Erinnerungen. */
  async setSettings(b: { trial: { days: number; tier: PremiumTier }; remind: boolean }) {
    const d = await readPremium(this.prisma, true);
    d.trial = b.trial; d.remind = b.remind;
    await this.save(d);
    return { trial: d.trial, remind: d.remind };
  }

  /**
   * Erinnerungen an den Owner: 7 Tage und 1 Tag vor Ablauf sowie beim Ablauf – je Stufe und Ablaufdatum genau einmal
   * (übersteht Neustarts). Gibt die gemeldeten Server zurück; ohne Owner-ID oder Token wird nichts als gemeldet markiert.
   */
  async remindTick(now = new Date()) {
    const d = await readPremium(this.prisma, true);
    if (!d.remind) return [];
    const names = await this.names();
    const due: { guildId: string; name: string; text: string; key: string }[] = [];
    for (const [guildId, grant] of Object.entries(d.servers)) {
      const stage = premiumReminderStage(premiumState(grant, now));
      if (!stage) continue;
      const key = `${stage}@${grant.expiresAt}`;
      if (d.notified[guildId] === key) continue;
      // abgelaufen, aber nie vorher gemeldet → trotzdem nur die Ablauf-Meldung
      const name = names.get(guildId) ?? guildId;
      due.push({ guildId, name, key, text: `**${name}**: ${PREMIUM_TIER_LABEL[grant.tier]} ${PREMIUM_REMINDER_LABEL[stage]}${grant.expiresAt ? ` (${new Date(grant.expiresAt).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' })})` : ''}${grant.note ? ` – ${grant.note}` : ''}` });
    }
    if (!due.length) return [];
    const ownerId = await this.owner.ownerDiscordId();
    const token = this.env.DISCORD_TOKEN;
    if (!ownerId || !token) return [];
    const ch = await discord(token, 'POST', '/users/@me/channels', { recipient_id: ownerId });
    if (!ch.ok) return [];
    const { id } = (await ch.json()) as { id: string };
    const r = await discord(token, 'POST', `/channels/${id}/messages`, {
      embeds: [{ title: '⭐ Premium-Erinnerung', color: 0xf59e0b, description: due.map((x) => `• ${x.text}`).join('\n').slice(0, 4000), footer: { text: 'Verlängern im Owner-Bereich → Premium' } }],
      allowed_mentions: { parse: [] },
    });
    if (!r.ok) return [];
    for (const x of due) d.notified[x.guildId] = x.key;
    await writePremium(this.prisma, d);
    return due.map((x) => x.guildId);
  }

  /** Welche Module nur mit (welcher) Premium-Stufe laufen. Leer = alles frei. */
  async setLocked(locked: Record<string, PremiumTier>) {
    for (const k of Object.keys(locked)) if (!LOCKABLE_MODULES.some((m) => m.key === k)) throw new AppError('VALIDATION_FAILED', `Modul „${k}“ kann nicht gesperrt werden.`);
    const d = await readPremium(this.prisma, true);
    d.locked = locked;
    await this.save(d);
    return { locked };
  }

  /** Gutschein-Codes erzeugen. Der Klartext kommt nur in dieser Antwort vor. */
  async createCodes(b: { tier: PremiumTier; days: number | null; count: number; note?: string | null }) {
    const d = await readPremium(this.prisma, true);
    const codes: string[] = [];
    for (let i = 0; i < b.count; i++) {
      const code = newCode();
      codes.push(code);
      d.codes.push({ id: randomUUID(), hash: hash(code), hint: code.slice(-4), tier: b.tier, days: b.days, note: b.note ?? null, createdAt: new Date().toISOString(), usedAt: null, usedBy: null, usedByName: null });
    }
    await this.save(d);
    return { codes };
  }

  async deleteCode(id: string) {
    const d = await readPremium(this.prisma, true);
    const before = d.codes.length;
    d.codes = d.codes.filter((c) => c.id !== id || !!c.usedAt);
    if (d.codes.length === before) throw new AppError('NOT_FOUND', 'Code nicht gefunden oder schon eingelöst.');
    await this.save(d);
  }

  // ───────── Server-Seite (Dashboard, Bot) ─────────

  /** Premium-Stand des gewählten Servers – sehen alle Mitglieder. */
  async status() {
    const guildId = currentGuild();
    const banner = await this.banner();
    if (!guildId) return { guildId: null, trial: null, state: premiumState(null), tierLabel: null, locked: [], lockedAll: {}, banner };
    const d = await readPremium(this.prisma);
    const state = premiumState(d.servers[guildId]);
    const lockedAll = Object.fromEntries(Object.entries(d.locked).map(([k, t]) => [k, { tier: t, tierLabel: PREMIUM_TIER_LABEL[t], name: LOCKABLE_MODULES.find((m) => m.key === k)?.name ?? k }]));
    const trial = { available: d.trial.days > 0 && !d.trials[guildId] && !state.active, used: !!d.trials[guildId], days: d.trial.days, tierLabel: PREMIUM_TIER_LABEL[d.trial.tier] };
    return { guildId, trial, state, tierLabel: state.tier ? PREMIUM_TIER_LABEL[state.tier] : null, soon: state.active && state.daysLeft !== null && state.daysLeft <= SOON_DAYS, locked: premiumLockedModules(d.locked, state), lockedAll, banner };
  }

  /** Code auf dem gewählten Server einlösen (Recht `modules.manage`): höhere Stufe gewinnt, die Tage werden angehängt. */
  async redeem(actor: Actor, code: string) {
    const guildId = currentGuild();
    if (!guildId) throw new AppError('VALIDATION_FAILED', 'Wähle oben zuerst einen Server.');
    const server = await this.authz.server(guildId);
    if (!server || server.archivedAt) throw new AppError('NOT_FOUND', 'Dieser Server ist nicht registriert.');
    const d = await readPremium(this.prisma, true);
    const h = hash(code);
    const c = d.codes.find((x) => x.hash === h);
    if (!c || c.usedAt) throw new AppError('VALIDATION_FAILED', 'Code ungültig oder schon eingelöst.');
    const now = new Date();
    const cur = d.servers[guildId];
    const state = premiumState(cur, now);
    const tier = state.active && premiumRank(state.tier) > premiumRank(c.tier) ? state.tier! : c.tier;
    const g: PremiumGrant = { tier, since: state.active && cur ? cur.since : now.toISOString(), expiresAt: extendPremium(state.active ? cur?.expiresAt : undefined, c.days, now, state.active), note: cur?.note ?? null, source: state.active && cur ? cur.source : 'code' };
    d.servers[guildId] = g;
    c.usedAt = now.toISOString(); c.usedBy = guildId; c.usedByName = server.name;
    const entry: PremiumHistory = { at: now.toISOString(), guildId, name: server.name, action: 'redeem', tier: g.tier, expiresAt: g.expiresAt, note: `Code …${c.hint}`, by: actor.userId ?? 'bot' };
    d.history.push(entry);
    await this.save(d);
    await this.audit.record(actor, { action: 'premium.redeem', module: 'core', entityType: 'Premium', after: { guildId, tier: g.tier, expiresAt: g.expiresAt } }).catch(() => undefined);
    return { state: premiumState(g, now), tierLabel: PREMIUM_TIER_LABEL[g.tier] };
  }

  /** Testphase auf dem gewählten Server starten (Recht `modules.manage`): je Server nur einmal, nicht bei laufendem Premium. */
  async startTrial(actor: Actor) {
    const guildId = currentGuild();
    if (!guildId) throw new AppError('VALIDATION_FAILED', 'Wähle oben zuerst einen Server.');
    const server = await this.authz.server(guildId);
    if (!server || server.archivedAt) throw new AppError('NOT_FOUND', 'Dieser Server ist nicht registriert.');
    const d = await readPremium(this.prisma, true);
    if (d.trial.days <= 0) throw new AppError('VALIDATION_FAILED', 'Eine Testphase wird gerade nicht angeboten.');
    if (d.trials[guildId]) throw new AppError('CONFLICT', 'Dieser Server hat die Testphase schon genutzt.');
    const now = new Date();
    if (premiumState(d.servers[guildId], now).active) throw new AppError('CONFLICT', 'Dieser Server hat schon Premium.');
    const g: PremiumGrant = { tier: d.trial.tier, since: now.toISOString(), expiresAt: new Date(now.getTime() + d.trial.days * 86_400_000).toISOString(), note: 'Testphase', source: 'trial' };
    d.servers[guildId] = g;
    d.trials[guildId] = now.toISOString();
    d.history.push({ at: now.toISOString(), guildId, name: server.name, action: 'trial', tier: g.tier, expiresAt: g.expiresAt, note: `${d.trial.days} Tage`, by: actor.userId ?? 'bot' });
    await this.save(d);
    await this.audit.record(actor, { action: 'premium.trial', module: 'core', entityType: 'Premium', after: { guildId, tier: g.tier, expiresAt: g.expiresAt } }).catch(() => undefined);
    return { state: premiumState(g, now), tierLabel: PREMIUM_TIER_LABEL[g.tier] };
  }

  // ───────── Mitteilung in allen Dashboards ─────────

  async banner(): Promise<Banner | null> {
    if (!this.bannerCache || Date.now() - this.bannerCache.at > 10_000) {
      const row = await runInGuild(null, async () => await this.prisma.systemSetting.findUnique({ where: { key: BANNER_KEY } }));
      this.bannerCache = { at: Date.now(), banner: (row?.value as Banner | null) ?? null };
    }
    const b = this.bannerCache.banner;
    return b && b.text && (!b.until || new Date(b.until).getTime() > Date.now()) ? b : null;
  }

  async setBanner(b: Omit<Banner, 'updatedAt'> | null) {
    const value = b ? { ...b, updatedAt: new Date().toISOString() } : null;
    await runInGuild(null, async () => await this.prisma.systemSetting.upsert({ where: { key: BANNER_KEY }, create: { key: BANNER_KEY, value: (value ?? {}) as unknown as Prisma.InputJsonValue }, update: { value: (value ?? {}) as unknown as Prisma.InputJsonValue } }));
    this.bannerCache = { at: Date.now(), banner: value };
    return { banner: value };
  }

  /** Für Tests: Zwischenspeicher leeren. */
  reset() { invalidatePremium(); this.authz.invalidate(); this.bannerCache = null; }
}
