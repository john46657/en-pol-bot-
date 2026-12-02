"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PremiumService = void 0;
const node_crypto_1 = require("node:crypto");
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const shared_1 = require("@enrp/shared");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
const authorization_service_1 = require("../authz/authorization.service");
const errors_1 = require("../common/errors");
const DAY = 86_400_000;
const hashCode = (code) => (0, node_crypto_1.createHash)('sha256').update(code).digest('hex');
const iso = (d) => (d ? d.toISOString() : null);
/**
 * Premium-Abo je Discord-Server: Konfiguration (Owner), Vergabe/Entzug (Owner), Codes (Owner erzeugt, Server-Admins lösen ein)
 * und der Status für das Dashboard/den Bot. Die eigentliche Sperre der Module macht der AuthorizationService.
 */
let PremiumService = class PremiumService {
    prisma;
    audit;
    authz;
    constructor(prisma, audit, authz) {
        this.prisma = prisma;
        this.audit = audit;
        this.authz = authz;
    }
    async config() {
        const row = await this.prisma.systemSetting.findUnique({ where: { key: authorization_service_1.PREMIUM_CONFIG_KEY } });
        return (0, shared_1.parsePremiumConfig)(row?.value);
    }
    async setConfig(actor, input) {
        const before = await this.config();
        const unknown = input.modules.filter((m) => !shared_1.PREMIUM_ELIGIBLE_MODULES.includes(m));
        if (unknown.length)
            throw new errors_1.AppError('VALIDATION_FAILED', `Diese Module können nicht Premium sein: ${unknown.join(', ')}`);
        const next = (0, shared_1.parsePremiumConfig)(input);
        await this.prisma.systemSetting.upsert({ where: { key: authorization_service_1.PREMIUM_CONFIG_KEY }, create: { key: authorization_service_1.PREMIUM_CONFIG_KEY, value: next }, update: { value: next } });
        await this.audit.record(actor, { action: 'premium.config', module: 'premium', entityType: 'SystemSetting', entityId: authorization_service_1.PREMIUM_CONFIG_KEY, before, after: next, serverId: null });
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
            eligibleModules: shared_1.PREMIUM_ELIGIBLE_MODULES.map((k) => ({ key: k, name: (0, shared_1.moduleDef)(k)?.name ?? k })),
            extras: shared_1.PREMIUM_EXTRAS,
            limitLabels: shared_1.PREMIUM_LIMIT_LABEL,
            servers: servers.map((s) => ({
                id: s.id, guildId: s.guildId, name: s.name, status: s.status,
                active: (0, shared_1.isPremiumActive)(s.premium, now), expiresAt: s.premium ? iso(s.premium.expiresAt) : null, hadPremium: !!s.premium,
                permanent: !!s.premium && s.premium.expiresAt === null, daysLeft: s.premium ? (0, shared_1.premiumDaysLeft)(s.premium, now) : 0,
                source: s.premium?.source ?? null, note: s.premium?.note ?? null,
            })),
            codes: codes.map((c) => this.codeView(c, now)),
            redemptions: redemptions.map((r) => ({ id: r.id, at: r.createdAt.toISOString(), server: r.server.name, guildId: r.server.guildId, code: (0, shared_1.maskPremiumCode)(r.code.last4), afterUntil: iso(r.afterUntil) })),
        };
    }
    codeView(c, now = new Date()) {
        const state = c.revokedAt ? 'REVOKED' : c.uses >= c.maxUses ? 'USED' : c.validUntil && c.validUntil <= now ? 'EXPIRED' : 'OPEN';
        return { id: c.id, code: (0, shared_1.maskPremiumCode)(c.last4), days: c.days, duration: (0, shared_1.premiumDurationText)(c.days), maxUses: c.maxUses, uses: c.uses, validUntil: iso(c.validUntil), note: c.note, createdAt: c.createdAt.toISOString(), state };
    }
    async serverById(serverId) {
        const s = await this.prisma.discordServer.findUnique({ where: { id: serverId }, include: { premium: true } });
        if (!s)
            throw new errors_1.AppError('NOT_FOUND', 'Server nicht gefunden.');
        return s;
    }
    // ───────── Owner: Vergabe ─────────
    /** Premium vergeben bzw. verlängern (`days: null` = dauerhaft). Läuft Premium noch, wird ab dem bisherigen Ende verlängert. */
    async grant(actor, serverId, days, note) {
        const s = await this.serverById(serverId);
        const next = (0, shared_1.extendPremium)(s.premium, days);
        if ('error' in next)
            throw new errors_1.AppError('CONFLICT', next.error);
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
    async revoke(actor, serverId) {
        const s = await this.serverById(serverId);
        if (!s.premium || !(0, shared_1.isPremiumActive)(s.premium))
            throw new errors_1.AppError('CONFLICT', 'Dieser Server hat kein aktives Premium.');
        const now = new Date();
        await this.prisma.serverPremium.update({ where: { serverId }, data: { expiresAt: now, updatedById: actor.userId } });
        await this.audit.record(actor, { action: 'premium.revoke', module: 'premium', entityType: 'ServerPremium', entityId: s.guildId, serverId: s.guildId, before: { expiresAt: iso(s.premium.expiresAt) }, after: { expiresAt: iso(now) } });
        this.authz.invalidate();
        return { active: false };
    }
    // ───────── Owner: Codes ─────────
    /** Codes erzeugen. Klartext NUR in dieser Antwort – gespeichert wird der Hash. */
    async createCodes(actor, b) {
        const validUntil = b.validDays ? new Date(Date.now() + b.validDays * DAY) : null;
        const created = [];
        for (let i = 0; i < b.count; i++) {
            for (let attempt = 0;; attempt++) {
                const code = (0, shared_1.generatePremiumCode)((n) => (0, node_crypto_1.randomBytes)(n));
                try {
                    const row = await this.prisma.premiumCode.create({ data: { codeHash: hashCode(code), last4: code.slice(-4), days: b.days, maxUses: b.maxUses, validUntil, note: b.note, createdById: actor.userId } });
                    created.push({ id: row.id, code });
                    break;
                }
                catch (e) {
                    // extrem unwahrscheinliche Kollision → neuer Code
                    if (!(e instanceof client_1.Prisma.PrismaClientKnownRequestError && e.code === 'P2002') || attempt >= 3)
                        throw e;
                }
            }
        }
        await this.audit.record(actor, { action: 'premium.codes.create', module: 'premium', entityType: 'PremiumCode', entityId: created.map((c) => c.id).join(',').slice(0, 190), serverId: null, after: { count: b.count, days: b.days, maxUses: b.maxUses, validUntil: iso(validUntil), note: b.note, codes: created.map((c) => (0, shared_1.maskPremiumCode)(c.code.slice(-4))) } });
        return { codes: created.map((c) => c.code), duration: (0, shared_1.premiumDurationText)(b.days), validUntil: iso(validUntil) };
    }
    async revokeCode(actor, id) {
        const c = await this.prisma.premiumCode.findUnique({ where: { id } });
        if (!c)
            throw new errors_1.AppError('NOT_FOUND', 'Code nicht gefunden.');
        if (c.revokedAt)
            return this.codeView(c);
        const saved = await this.prisma.premiumCode.update({ where: { id }, data: { revokedAt: new Date() } });
        await this.audit.record(actor, { action: 'premium.codes.revoke', module: 'premium', entityType: 'PremiumCode', entityId: id, serverId: null, after: { code: (0, shared_1.maskPremiumCode)(c.last4) } });
        return this.codeView(saved);
    }
    // ───────── Server: Status + Einlösen ─────────
    async serverByGuild(actor, guildId, permission) {
        if (!guildId)
            throw new errors_1.AppError('VALIDATION_FAILED', 'Bitte oben zuerst einen Server wählen.');
        await this.authz.assert(actor.userId, guildId, permission, {}, { requestId: actor.requestId });
        const s = await this.prisma.discordServer.findUnique({ where: { guildId }, include: { premium: true } });
        if (!s || s.archivedAt)
            throw new errors_1.AppError('NOT_FOUND', 'Dieser Discord-Server ist nicht registriert.');
        return s;
    }
    /** Premium-Status des gewählten Servers (für alle Mitglieder sichtbar). */
    async status(actor, guildId) {
        const s = await this.serverByGuild(actor, guildId, 'dashboard.view');
        const config = await this.config();
        const now = new Date();
        const active = (0, shared_1.isPremiumActive)(s.premium, now);
        const daysLeft = s.premium ? (0, shared_1.premiumDaysLeft)(s.premium, now) : 0;
        const locked = [...(await this.authz.premiumLocked(s.id))];
        const blocked = await this.authz.premiumBlockedExtras(s.guildId);
        return {
            guildId: s.guildId, server: s.name, active, permanent: active && s.premium?.expiresAt === null,
            expiresAt: s.premium ? iso(s.premium.expiresAt) : null, daysLeft,
            /** Hinweis „läuft bald ab“ anzeigen? */
            expiringSoon: active && daysLeft !== null && config.remindDays > 0 && daysLeft <= config.remindDays,
            enforced: config.enabled,
            modules: config.modules.map((k) => ({ key: k, name: (0, shared_1.moduleDef)(k)?.name ?? k, locked: locked.includes(k) })),
            /** Extras nur mit Premium (je Extra: fehlt es diesem Server gerade?) */
            extras: config.extras.map((k) => ({ key: k, name: shared_1.PREMIUM_EXTRAS.find((e) => e.key === k).name, description: shared_1.PREMIUM_EXTRAS.find((e) => e.key === k).description, locked: blocked.has(k) })),
            /** Grenzen ohne Premium (nur wenn das Extra „Höhere Grenzen“ gilt) */
            freeLimits: config.extras.includes('limits') ? Object.entries(config.freeLimits).map(([k, v]) => ({ key: k, label: shared_1.PREMIUM_LIMIT_LABEL[k], max: v })) : [],
            info: config.info, link: config.link,
        };
    }
    /** Code auf dem Server einlösen (Recht `modules.manage` auf genau diesem Server). Sicher gegen gleichzeitiges Einlösen. */
    async redeem(actor, guildId, raw) {
        const s = await this.serverByGuild(actor, guildId, 'modules.manage');
        const code = (0, shared_1.normalizePremiumCode)(raw);
        const fail = async (msg) => {
            await this.audit.record(actor, { action: 'premium.redeem', module: 'premium', entityType: 'PremiumCode', entityId: code ? code.slice(-4) : 'ungültig', serverId: s.guildId, result: 'FAILED', reason: msg });
            return new errors_1.AppError('VALIDATION_FAILED', msg);
        };
        if (!code)
            throw await fail('Das ist kein gültiger Premium-Code (Format: PREM-XXXX-XXXX-XXXX).');
        const result = await this.prisma.$transaction(async (tx) => {
            await tx.$executeRaw `SELECT pg_advisory_xact_lock(hashtext(${`premium:${s.id}`}))`;
            const c = await tx.premiumCode.findUnique({ where: { codeHash: hashCode(code) } });
            const now = new Date();
            if (!c || c.revokedAt)
                return { error: 'Diesen Premium-Code gibt es nicht oder er wurde gesperrt.' };
            if (c.validUntil && c.validUntil <= now)
                return { error: 'Dieser Premium-Code ist abgelaufen.' };
            if (await tx.premiumRedemption.findUnique({ where: { codeId_serverId: { codeId: c.id, serverId: s.id } } }))
                return { error: 'Dieser Code wurde auf diesem Server schon eingelöst.' };
            const current = await tx.serverPremium.findUnique({ where: { serverId: s.id } });
            const next = (0, shared_1.extendPremium)(current, c.days, now);
            if ('error' in next)
                return { error: next.error };
            // Nutzung nur zählen, solange noch frei (gleichzeitige Einlösungen auf verschiedenen Servern)
            const used = await tx.premiumCode.updateMany({ where: { id: c.id, uses: { lt: c.maxUses }, revokedAt: null }, data: { uses: { increment: 1 } } });
            if (!used.count)
                return { error: 'Dieser Premium-Code wurde bereits vollständig eingelöst.' };
            await tx.serverPremium.upsert({
                where: { serverId: s.id },
                create: { serverId: s.id, expiresAt: next.expiresAt, source: 'CODE', updatedById: actor.userId },
                update: { expiresAt: next.expiresAt, source: 'CODE', updatedById: actor.userId },
            });
            await tx.premiumRedemption.create({ data: { codeId: c.id, serverId: s.id, userId: actor.userId, beforeUntil: current?.expiresAt ?? null, afterUntil: next.expiresAt } });
            await this.audit.record(actor, { action: 'premium.redeem', module: 'premium', entityType: 'PremiumCode', entityId: c.id, serverId: s.guildId, before: { expiresAt: iso(current?.expiresAt) }, after: { expiresAt: iso(next.expiresAt), days: c.days } }, tx);
            return { expiresAt: next.expiresAt, days: c.days };
        });
        if ('error' in result)
            throw await fail(result.error);
        this.authz.invalidate();
        return { ok: true, expiresAt: iso(result.expiresAt), permanent: result.expiresAt === null, added: (0, shared_1.premiumDurationText)(result.days) };
    }
};
exports.PremiumService = PremiumService;
exports.PremiumService = PremiumService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, audit_service_1.AuditService, authorization_service_1.AuthorizationService])
], PremiumService);
//# sourceMappingURL=premium.service.js.map