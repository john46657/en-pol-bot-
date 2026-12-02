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
exports.MessageBuilderService = exports.templateExportQuery = exports.templateImportSchema = exports.channelsConfigSchema = exports.categorySchema = exports.copyDocSchema = exports.updateDocSchema = exports.createDocSchema = exports.docKind = exports.sf = void 0;
exports.requireGuild = requireGuild;
const common_1 = require("@nestjs/common");
const zod_1 = require("zod");
const shared_1 = require("@enrp/shared");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
const permission_service_1 = require("../authz/permission.service");
const discord_service_1 = require("../discord/discord.service");
const errors_1 = require("../common/errors");
const guild_context_1 = require("../common/guild-context");
const authorization_service_1 = require("../authz/authorization.service");
exports.sf = zod_1.z.string().regex(/^\d{15,25}$/, 'Discord-ID (15–25 Ziffern)');
exports.docKind = zod_1.z.enum(['DRAFT', 'TEMPLATE']);
exports.createDocSchema = zod_1.z.object({
    kind: exports.docKind,
    name: zod_1.z.string().trim().min(1, 'Name fehlt.').max(100),
    categoryId: zod_1.z.string().uuid().nullable().default(null),
    data: shared_1.mbDocumentDataSchema.optional(),
});
exports.updateDocSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(1, 'Name fehlt.').max(100),
    categoryId: zod_1.z.string().uuid().nullable().default(null),
    channelId: exports.sf.nullable().default(null),
    data: shared_1.mbDocumentDataSchema,
    /** Stand, auf dem die Änderung beruht (optimistisches Sperren) */
    version: zod_1.z.number().int().min(1),
});
exports.copyDocSchema = zod_1.z.object({ kind: exports.docKind, name: zod_1.z.string().trim().min(1).max(100).optional(), categoryId: zod_1.z.string().uuid().nullable().optional() });
exports.categorySchema = zod_1.z.object({ name: zod_1.z.string().trim().min(1, 'Name fehlt.').max(60), position: zod_1.z.number().int().min(0).max(1000).optional() });
exports.channelsConfigSchema = zod_1.z.object({ channelIds: zod_1.z.array(exports.sf).max(200) });
exports.templateImportSchema = shared_1.mbTemplateExportSchema;
exports.templateExportQuery = zod_1.z.object({ ids: zod_1.z.string().max(4000).optional() });
const CHANNELS_KEY = 'messagebuilder.channels'; // je Server (server-scope.ts leitet auf `…@<Server>` um)
/** Message Builder arbeitet immer für genau einen Discord-Server (oben links gewählt). */
function requireGuild() {
    const g = (0, guild_context_1.currentGuild)();
    if (!g)
        throw new errors_1.AppError('VALIDATION_FAILED', 'Bitte zuerst oben links einen Discord-Server wählen – der Message Builder arbeitet je Server.');
    return g;
}
/** Discord Message Builder: Entwürfe, Vorlagen, Kategorien und erlaubte Kanäle. Versand: MessageBuilderSendService. */
let MessageBuilderService = class MessageBuilderService {
    prisma;
    audit;
    perms;
    discord;
    authz;
    constructor(prisma, audit, perms, discord, authz) {
        this.prisma = prisma;
        this.audit = audit;
        this.perms = perms;
        this.discord = discord;
        this.authz = authz;
    }
    // ───────────── Rechte je Art ─────────────
    /** Entwürfe gehören der Person, die sie angelegt hat; Vorlagen sind gemeinsam und brauchen eigene Rechte. */
    async assertDoc(actor, doc, action) {
        const uid = actor.userId;
        if (doc.kind === 'DRAFT') {
            if (doc.createdById !== uid)
                throw new errors_1.AppError('NOT_FOUND', 'Entwurf nicht gefunden.');
            if (action !== 'read')
                await this.perms.assert(uid, 'messagebuilder.create');
            return;
        }
        const need = { read: null, edit: 'messagebuilder.templates_edit', delete: 'messagebuilder.templates_delete', create: 'messagebuilder.templates_create' }[action];
        if (need)
            await this.perms.assert(uid, need);
    }
    async load(id) {
        const d = await this.prisma.messageBuilderDocument.findFirst({ where: { id, guildId: requireGuild(), archivedAt: null } });
        if (!d)
            throw new errors_1.AppError('NOT_FOUND', 'Entwurf/Vorlage nicht gefunden.');
        return d;
    }
    /** Gespeicherte Daten lesen – defekte Einträge (z. B. von Hand geändert) ergeben eine leere Gruppe statt eines Absturzes. */
    dataOf(v) {
        const p = shared_1.mbDocumentDataSchema.safeParse(v);
        return p.success ? p.data : shared_1.mbDocumentDataSchema.parse({});
    }
    view(d, withData = true) {
        const data = this.dataOf(d.data);
        return {
            id: d.id, kind: d.kind, name: d.name, categoryId: d.categoryId, channelId: d.channelId, version: d.version, createdById: d.createdById,
            createdAt: d.createdAt, updatedAt: d.updatedAt, messageCount: data.messages.length, sourceTemplateId: d.sourceTemplateId, ...(withData ? { data } : {}),
        };
    }
    // ───────────── Entwürfe & Vorlagen ─────────────
    /** Vorlagen (alle) bzw. eigene Entwürfe – ohne Inhalt. */
    async list(actor, kind) {
        const rows = await this.prisma.messageBuilderDocument.findMany({
            where: { guildId: requireGuild(), kind, archivedAt: null, ...(kind === 'DRAFT' ? { createdById: actor.userId } : {}) },
            orderBy: { updatedAt: 'desc' }, take: 500,
        });
        const users = await this.names(rows.map((r) => r.updatedById ?? r.createdById));
        return rows.map((r) => ({ ...this.view(r, false), updatedByName: users.get(r.updatedById ?? r.createdById ?? '') ?? null }));
    }
    /** Premium-Grenze für Vorlagen (Beispielvorlagen zählen mit, werden aber immer ergänzt). `adding` = neue Vorlagen. */
    async premiumTemplateLimit(adding) {
        const guildId = requireGuild();
        const n = await this.prisma.messageBuilderDocument.count({ where: { guildId, kind: 'TEMPLATE', archivedAt: null } });
        await this.authz.assertPremiumLimit(guildId, 'mbTemplates', n + adding - 1);
    }
    async get(actor, id) {
        const d = await this.load(id);
        await this.assertDoc(actor, d, 'read');
        return this.view(d);
    }
    async create(actor, b, sourceTemplateId = null) {
        await this.assertDoc(actor, { kind: b.kind, createdById: actor.userId }, 'create');
        if (b.kind === 'TEMPLATE')
            await this.premiumTemplateLimit(1);
        if (b.categoryId)
            await this.assertCategory(b.categoryId);
        const data = b.data ?? shared_1.mbDocumentDataSchema.parse({ messages: [{ id: 'm1' }] });
        const d = await this.prisma.$transaction(async (tx) => {
            const d = await tx.messageBuilderDocument.create({ data: { guildId: requireGuild(), kind: b.kind, name: b.name, categoryId: b.categoryId, data: data, createdById: actor.userId, updatedById: actor.userId, sourceTemplateId } });
            await this.audit.record(actor, { action: b.kind === 'TEMPLATE' ? 'messagebuilder.template_create' : 'messagebuilder.draft_create', module: 'messagebuilder', entityType: 'MessageBuilderDocument', entityId: d.id, after: { name: d.name } }, tx);
            return d;
        });
        return this.view(d);
    }
    /** Autosave: gilt nur, wenn niemand zwischendurch gespeichert hat (sonst 409 mit aktuellem Stand). */
    async update(actor, id, b) {
        const d = await this.load(id);
        await this.assertDoc(actor, d, 'edit');
        if (b.categoryId && b.categoryId !== d.categoryId)
            await this.assertCategory(b.categoryId);
        const r = await this.prisma.messageBuilderDocument.updateMany({
            where: { id, guildId: requireGuild(), version: b.version, archivedAt: null },
            data: { name: b.name, categoryId: b.categoryId, channelId: b.channelId, data: b.data, version: { increment: 1 }, updatedById: actor.userId },
        });
        if (!r.count) {
            const cur = await this.load(id);
            throw new errors_1.AppError('CONFLICT', 'Inzwischen wurde eine neuere Fassung gespeichert (anderer Tab oder andere Person).', { current: this.view(cur) });
        }
        // Vorlagen: Änderungen protokollieren (Entwürfe nicht bei jedem Autosave)
        if (d.kind === 'TEMPLATE' && (d.name !== b.name || d.categoryId !== b.categoryId || JSON.stringify(d.data) !== JSON.stringify(b.data))) {
            await this.audit.record(actor, { action: 'messagebuilder.template_update', module: 'messagebuilder', entityType: 'MessageBuilderDocument', entityId: id, before: { name: d.name }, after: { name: b.name } });
        }
        return this.view(await this.load(id));
    }
    /** Kopie anlegen: Vorlage duplizieren, Entwurf als Vorlage speichern, Vorlage als neuen Entwurf laden. */
    async copy(actor, id, b) {
        const src = await this.load(id);
        await this.assertDoc(actor, src, 'read');
        const suffix = src.kind === b.kind ? ' (Kopie)' : '';
        // Vorlage → Entwurf: Herkunft merken („verwendete Vorlage“ in der Historie); Entwurf → Entwurf behält sie
        const source = src.kind === 'TEMPLATE' ? src.id : src.sourceTemplateId;
        return this.create(actor, { kind: b.kind, name: (b.name ?? `${src.name}${suffix}`).slice(0, 100), categoryId: b.categoryId === undefined ? src.categoryId : b.categoryId, data: this.dataOf(src.data) }, b.kind === 'DRAFT' ? source : null);
    }
    /** Löschen = archivieren (bleibt in der Datenbank und in Backups erhalten). */
    async remove(actor, id) {
        const d = await this.load(id);
        await this.assertDoc(actor, d, 'delete');
        await this.prisma.$transaction(async (tx) => {
            await tx.messageBuilderDocument.update({ where: { id }, data: { archivedAt: new Date(), updatedById: actor.userId } });
            await this.audit.record(actor, { action: d.kind === 'TEMPLATE' ? 'messagebuilder.template_delete' : 'messagebuilder.draft_delete', module: 'messagebuilder', entityType: 'MessageBuilderDocument', entityId: id, before: { name: d.name } }, tx);
        });
    }
    // ───────────── Kategorien ─────────────
    /** Kategorien des gewählten Servers; ein Server ohne Kategorien bekommt die Standard-Kategorien. */
    async categories() {
        const guildId = requireGuild();
        const list = () => this.prisma.messageBuilderCategory.findMany({ where: { guildId }, orderBy: [{ position: 'asc' }, { name: 'asc' }], select: { id: true, name: true, position: true } });
        const rows = await list();
        if (rows.length)
            return rows;
        await this.prisma.messageBuilderCategory.createMany({ data: shared_1.MB_DEFAULT_CATEGORIES.map((name, position) => ({ guildId, name, position })), skipDuplicates: true });
        // Ganz neuer Server (noch nie Vorlagen): neutrale Beispielvorlagen dazu – nichts Bestehendes wird verändert
        if (!(await this.prisma.messageBuilderDocument.count({ where: { guildId, kind: 'TEMPLATE' } })))
            await this.addExamples(null);
        return list();
    }
    // ───────────── Beispielvorlagen, Import/Export ─────────────
    /**
     * Beispielvorlagen ergänzen: nur Vorlagen, deren Name es (auch archiviert) noch nicht gibt; fehlende Kategorien werden
     * angelegt. Bestehende Vorlagen und Nachrichten werden nie überschrieben.
     */
    async addExamples(actor) {
        const guildId = requireGuild();
        const existing = new Set((await this.prisma.messageBuilderDocument.findMany({ where: { guildId, kind: 'TEMPLATE' }, select: { name: true } })).map((d) => d.name));
        const todo = shared_1.MB_EXAMPLE_TEMPLATES.filter((t) => !existing.has(t.name));
        if (!todo.length)
            return { added: [], skipped: shared_1.MB_EXAMPLE_TEMPLATES.map((t) => t.name) };
        const cats = await this.categoryIdsFor(todo.map((t) => t.category), true);
        await this.prisma.$transaction(async (tx) => {
            for (const t of todo) {
                const d = await tx.messageBuilderDocument.create({ data: { guildId, kind: 'TEMPLATE', name: t.name, categoryId: cats.get(t.category) ?? null, data: t.data, createdById: actor?.userId ?? null, updatedById: actor?.userId ?? null } });
                if (actor)
                    await this.audit.record(actor, { action: 'messagebuilder.template_create', module: 'messagebuilder', entityType: 'MessageBuilderDocument', entityId: d.id, after: { name: d.name, example: true } }, tx);
            }
        });
        return { added: todo.map((t) => t.name), skipped: shared_1.MB_EXAMPLE_TEMPLATES.filter((t) => existing.has(t.name)).map((t) => t.name) };
    }
    /** Kategorie-IDs nach Name; fehlende werden (falls erlaubt) angelegt. */
    async categoryIdsFor(names, create) {
        const guildId = requireGuild();
        const wanted = [...new Set(names.filter((n) => !!n))];
        const have = await this.prisma.messageBuilderCategory.findMany({ where: { guildId }, select: { id: true, name: true, position: true } });
        const map = new Map(have.map((c) => [c.name, c.id]));
        let pos = Math.max(-1, ...have.map((c) => c.position));
        for (const n of wanted) {
            if (map.has(n) || !create)
                continue;
            const c = await this.prisma.messageBuilderCategory.create({ data: { guildId, name: n, position: ++pos } });
            map.set(n, c.id);
        }
        return map;
    }
    /** Vorlagen exportieren (alle oder ausgewählte) im Austauschformat. */
    async exportTemplates(ids) {
        const guildId = requireGuild();
        const rows = await this.prisma.messageBuilderDocument.findMany({ where: { guildId, kind: 'TEMPLATE', archivedAt: null, ...(ids?.length ? { id: { in: ids } } : {}) }, include: { category: true }, orderBy: { name: 'asc' } });
        return { format: shared_1.MB_TEMPLATE_EXPORT_FORMAT, version: 1, exportedAt: new Date().toISOString(), templates: rows.map((r) => ({ name: r.name, category: r.category?.name ?? null, data: this.dataOf(r.data) })) };
    }
    /** Vorlagen importieren: immer als neue Vorlagen (gleicher Name → „(Import)“), nie überschreiben. */
    async importTemplates(actor, b) {
        const guildId = requireGuild();
        await this.perms.assert(actor.userId, 'messagebuilder.templates_create');
        const mayCreateCats = await this.perms.has(actor.userId, 'messagebuilder.templates_edit');
        await this.premiumTemplateLimit(b.templates.length);
        const cats = await this.categoryIdsFor(b.templates.map((t) => t.category), mayCreateCats);
        const names = new Set((await this.prisma.messageBuilderDocument.findMany({ where: { guildId, kind: 'TEMPLATE', archivedAt: null }, select: { name: true } })).map((d) => d.name));
        const created = [];
        await this.prisma.$transaction(async (tx) => {
            for (const t of b.templates) {
                let name = t.name;
                for (let k = 1; names.has(name); k++)
                    name = `${t.name} (Import${k > 1 ? ` ${k}` : ''})`.slice(0, 100);
                names.add(name);
                const d = await tx.messageBuilderDocument.create({ data: { guildId, kind: 'TEMPLATE', name, categoryId: (t.category && cats.get(t.category)) || null, data: t.data, createdById: actor.userId, updatedById: actor.userId } });
                created.push({ id: d.id, name });
            }
            await this.audit.record(actor, { action: 'messagebuilder.template_import', module: 'messagebuilder', entityType: 'MessageBuilderDocument', entityId: created[0]?.id, after: { count: created.length, names: created.map((c) => c.name) } }, tx);
        });
        return { created };
    }
    async assertCategory(id) {
        if (!(await this.prisma.messageBuilderCategory.findFirst({ where: { id, guildId: requireGuild() } })))
            throw new errors_1.AppError('VALIDATION_FAILED', 'Diese Kategorie gibt es nicht (mehr).');
    }
    async createCategory(actor, b) {
        if (await this.prisma.messageBuilderCategory.findFirst({ where: { guildId: requireGuild(), name: b.name } }))
            throw new errors_1.AppError('CONFLICT', 'Diese Kategorie gibt es schon.');
        const max = await this.prisma.messageBuilderCategory.aggregate({ where: { guildId: requireGuild() }, _max: { position: true } });
        const c = await this.prisma.messageBuilderCategory.create({ data: { guildId: requireGuild(), name: b.name, position: b.position ?? (max._max.position ?? -1) + 1 } });
        await this.audit.record(actor, { action: 'messagebuilder.category_create', module: 'messagebuilder', entityType: 'MessageBuilderCategory', entityId: c.id, after: { name: c.name } });
        return c;
    }
    async updateCategory(actor, id, b) {
        const old = await this.prisma.messageBuilderCategory.findFirst({ where: { id, guildId: requireGuild() } });
        if (!old)
            throw new errors_1.AppError('NOT_FOUND', 'Kategorie nicht gefunden.');
        const dup = await this.prisma.messageBuilderCategory.findFirst({ where: { guildId: requireGuild(), name: b.name } });
        if (dup && dup.id !== id)
            throw new errors_1.AppError('CONFLICT', 'Diese Kategorie gibt es schon.');
        const c = await this.prisma.messageBuilderCategory.update({ where: { id }, data: { name: b.name, ...(b.position !== undefined ? { position: b.position } : {}) } });
        await this.audit.record(actor, { action: 'messagebuilder.category_update', module: 'messagebuilder', entityType: 'MessageBuilderCategory', entityId: id, before: { name: old.name }, after: { name: c.name } });
        return c;
    }
    /** Kategorie löschen: Vorlagen bleiben erhalten (ohne Kategorie). */
    async removeCategory(actor, id) {
        const old = await this.prisma.messageBuilderCategory.findFirst({ where: { id, guildId: requireGuild() } });
        if (!old)
            throw new errors_1.AppError('NOT_FOUND', 'Kategorie nicht gefunden.');
        await this.prisma.$transaction(async (tx) => {
            await tx.messageBuilderDocument.updateMany({ where: { categoryId: id, guildId: old.guildId }, data: { categoryId: null } });
            await tx.messageBuilderCategory.delete({ where: { id } });
            await this.audit.record(actor, { action: 'messagebuilder.category_delete', module: 'messagebuilder', entityType: 'MessageBuilderCategory', entityId: id, before: { name: old.name } }, tx);
        });
    }
    // ───────────── Kanäle (des gewählten Discord-Servers) ─────────────
    async allowedChannelIds(guildId = (0, guild_context_1.currentGuild)()) {
        if (!guildId)
            requireGuild();
        // Einstellung des Servers (server-scope.ts leitet im Kontext des Servers auf `…@<Server>` um)
        const v = (await (0, guild_context_1.runInGuild)(guildId, () => this.prisma.systemSetting.findUnique({ where: { key: CHANNELS_KEY } })))?.value;
        const p = exports.channelsConfigSchema.safeParse(v);
        return p.success ? p.data.channelIds : [];
    }
    async setAllowedChannels(actor, b) {
        const ids = [...new Set(b.channelIds)];
        const known = new Set((await this.serverInfo()).channels.map((c) => c.id));
        const unknown = ids.filter((i) => !known.has(i));
        if (unknown.length)
            throw new errors_1.AppError('VALIDATION_FAILED', `Kanal gehört nicht zum Discord-Server: ${unknown.join(', ')}`);
        const value = { channelIds: ids };
        await this.prisma.$transaction(async (tx) => {
            await tx.systemSetting.upsert({ where: { key: CHANNELS_KEY }, create: { key: CHANNELS_KEY, value }, update: { value } });
            await this.audit.record(actor, { action: 'messagebuilder.channels_update', module: 'messagebuilder', entityType: 'SystemSetting', entityId: CHANNELS_KEY, after: { channelIds: ids } }, tx);
        });
        return { channelIds: ids };
    }
    /**
     * Gewählter Discord-Server laut Bot-Meldung: Textkanäle (mit Bot-Rechten, falls gemeldet) und Rollen. Nur dieser Server –
     * Kanäle und Rollen anderer Server sind hier nie wählbar.
     */
    async serverInfo(guildId = (0, guild_context_1.currentGuild)()) {
        const none = { guild: null, channels: [], threads: [], roles: [], configured: !!guildId };
        if (!guildId)
            return { ...none, problem: 'no_server' };
        const g = (await this.discord.guilds()).find((x) => x.id === guildId);
        // Ursache nennen: Bot ist (noch) nicht auf dem Server bzw. hat ihn noch nicht gemeldet
        if (!g)
            return { ...none, problem: 'no_report' };
        const allowed = await this.allowedChannelIds(guildId);
        const cats = new Map(g.channels.filter((c) => c.type === 'category').map((c) => [c.id, c]));
        const forums = new Map((g.forums ?? []).map((f) => [f.id, f]));
        const channels = g.channels.filter((c) => c.type === 'text' || forums.has(c.id))
            .sort((a, b) => (cats.get(a.parentId ?? '')?.position ?? -1) - (cats.get(b.parentId ?? '')?.position ?? -1) || a.position - b.position)
            .map((c) => ({ id: c.id, name: c.name, type: forums.has(c.id) ? 'forum' : 'text', category: (c.parentId && cats.get(c.parentId)?.name) || null, position: c.position, bot: c.bot ?? forums.get(c.id)?.bot ?? null, allowed: !allowed.length || allowed.includes(c.id) }));
        const known = new Set(channels.map((c) => c.id));
        const threads = (g.threads ?? []).filter((t) => known.has(t.parentId)).map((t) => ({ id: t.id, name: t.name, parentId: t.parentId }));
        return { guild: { id: g.id, name: g.name, icon: g.icon }, channels, threads, roles: [...g.roles].sort((a, b) => b.position - a.position), configured: true, restricted: allowed.length > 0 };
    }
    async names(ids) {
        const list = [...new Set(ids.filter((x) => !!x))];
        const users = list.length ? await this.prisma.user.findMany({ where: { id: { in: list } }, select: { id: true, displayName: true } }) : [];
        return new Map(users.map((u) => [u.id, u.displayName]));
    }
};
exports.MessageBuilderService = MessageBuilderService;
exports.MessageBuilderService = MessageBuilderService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, audit_service_1.AuditService, permission_service_1.PermissionService, discord_service_1.DiscordService, authorization_service_1.AuthorizationService])
], MessageBuilderService);
//# sourceMappingURL=message-builder.service.js.map