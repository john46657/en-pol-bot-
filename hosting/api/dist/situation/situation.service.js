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
exports.SituationService = void 0;
const common_1 = require("@nestjs/common");
const shared_1 = require("@enrp/shared");
const prisma_service_1 = require("../prisma/prisma.service");
const audit_service_1 = require("../audit/audit.service");
const permission_service_1 = require("../authz/permission.service");
const cad_service_1 = require("../cad/cad.service");
const cad_config_service_1 = require("../cad/cad-config.service");
const quality_service_1 = require("../quality/quality.service");
const errors_1 = require("../common/errors");
const numbering_1 = require("../common/numbering");
const guild_context_1 = require("../common/guild-context");
const ai_json_1 = require("../applications/ai-review/ai-json");
const situation_ai_1 = require("./situation-ai");
const OPEN_REPORTS = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'REJECTED'];
const OPEN_APPLICATIONS = ['SUBMITTED', 'SCREENING', 'INTERVIEW', 'PENDING_DECISION'];
const CRITICAL_PRIORITIES = ['CRITICAL', 'URGENT', 'HIGH'];
const minutesSince = (d, now) => Math.max(0, Math.round((now - d.getTime()) / 60_000));
/** Ein Ergebnis wird so lange wiederverwendet, statt die KI erneut zu fragen (außer „neu erstellen“). */
const AI_REUSE_MS = 120_000;
/** Mindestabstand zwischen zwei KI-Aufrufen, auch bei „neu erstellen“ (Schutz vor Mehrfachklicks/Kosten). */
const AI_MIN_GAP_MS = process.env.NODE_ENV === 'test' ? 0 : 15_000;
const de = (d) => (d ? new Date(d).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' }) : '—');
/**
 * Automatischer Lageassistent: fasst ausschließlich vorhandene Daten zusammen (CAD, Dienst, Fahndungen, Berichte, ER:LC-Notrufe,
 * Störungen, offene Führungsaufgaben). Jeder Abschnitt nennt Quelle und Datenstand. Es wird nichts geschätzt oder ergänzt.
 */
let SituationService = class SituationService {
    prisma;
    audit;
    perms;
    cad;
    cadCfg;
    quality;
    log = new common_1.Logger('SituationAi');
    lastAi = null;
    aiInflight = null;
    ai = new ai_json_1.AiJsonRunner('KI-Lageeinschätzung', 'SITUATION_AI_DAILY_LIMIT', 200);
    constructor(prisma, audit, perms, cad, cadCfg, quality) {
        this.prisma = prisma;
        this.audit = audit;
        this.perms = perms;
        this.cad = cad;
        this.cadCfg = cadCfg;
        this.quality = quality;
    }
    async overview(actor) {
        const now = Date.now();
        const generatedAt = new Date(now).toISOString();
        const uid = actor.userId;
        const [cfg, incidents, units, canErlc] = await Promise.all([this.cadCfg.get(), this.cad.listIncidents({ active: true, take: 300 }, { userId: uid }), this.cad.listUnits(), this.perms.has(uid, 'cad.view_erlc')]);
        const label = (list, key) => list.find((x) => x.key === key)?.label ?? key ?? '—';
        // ---- Einsätze ----
        const activeUnits = (i) => i.units.filter((u) => !u.clearedAt);
        const incidentRows = incidents.map((i) => ({
            id: i.id, number: i.number, title: i.title, priority: i.priority, priorityLabel: label(cfg.priorities, i.priority), status: i.status, statusLabel: label(cfg.incidentStatuses, i.status),
            type: i.type, location: i.location, units: activeUnits(i).map((u) => u.unit.callsign), ageMinutes: minutesSince(i.createdAt, now), updatedAt: i.updatedAt, hasPosition: i.mapX !== null && i.mapZ !== null,
        }));
        const issues = await this.quality.incidentIssues(incidents.map((i) => i.id));
        const issueOf = new Map(issues.map((x) => [x.id, x]));
        const count = (xs, key) => xs.reduce((m, x) => { const k = key(x); m[k] = (m[k] ?? 0) + 1; return m; }, {});
        // ---- Einheiten & Beamte ----
        const unitRows = units.map((u) => ({ id: u.id, callsign: u.callsign, status: u.status, statusLabel: label(cfg.unitStatuses, u.status), type: u.type, current: u.current ? { id: u.current.id, number: u.current.number } : null, crew: u.memberNames }));
        const sessions = await this.prisma.dutySession.findMany({ where: { endedAt: null }, include: { user: { select: { id: true, displayName: true, personnel: { ...(0, guild_context_1.onePersonnel)(), select: { rank: true, callsign: true, team: true } } } } }, orderBy: { startedAt: 'asc' } });
        const unitByUser = new Map();
        for (const u of units)
            for (const m of u.members)
                unitByUser.set(m.userId, u.callsign);
        const officers = sessions.map((s) => ({ userId: s.userId, name: s.user.displayName, status: s.status, statusLabel: (0, shared_1.statusLabel)(s.status), rank: s.user.personnel[0]?.rank ?? null, department: s.user.personnel[0]?.team ?? null, callsign: s.callsign ?? s.user.personnel[0]?.callsign ?? null, unit: unitByUser.get(s.userId) ?? null, sinceMinutes: minutesSince(s.startedAt, now) }));
        // ---- Fahndungen ----
        const wanted = await this.prisma.wantedRecord.findMany({ where: { status: 'ACTIVE' }, orderBy: { createdAt: 'desc' }, take: 300 });
        const hitsToReview = await this.prisma.erlcWantedHit.count({ where: { reviewStatus: { in: ['NEW', 'REVIEW_REQUIRED'] } } });
        // ---- Berichte ----
        const seeAllReports = (await this.perms.has(uid, 'reports.review')) || (await this.perms.has(uid, 'reports.approve'));
        const openReports = await this.prisma.report.findMany({ where: { status: { in: OPEN_REPORTS } }, select: { id: true }, orderBy: { updatedAt: 'desc' }, take: 300 });
        const reportChecks = await this.quality.incompleteReports(openReports.map((r) => r.id));
        const reportsByStatus = count(reportChecks, (r) => r.status);
        // ---- Notrufe (ER:LC, nur mit Recht und nur echte Daten) ----
        const servers = canErlc ? await this.prisma.erlcServer.findMany({ where: { active: true }, select: { id: true, name: true, status: true, lastSyncAt: true, lastError: true, features: true } }) : [];
        const calls = canErlc && servers.length ? await this.cad.listCalls({ status: 'OPEN', take: 100 }) : [];
        // ---- Technische Störungen ----
        const disruptions = await this.prisma.integrationEvent.findMany({ where: { status: 'OPEN' }, orderBy: { lastAt: 'desc' }, take: 20, select: { id: true, source: true, sourceName: true, step: true, message: true, count: true, firstAt: true, lastAt: true, alertedAt: true, acknowledgedAt: true } });
        // ---- Offene Führungsaufgaben ----
        const [hrRequests, examsToGrade, leavePending, applicationsOpen, handoverOpen] = await Promise.all([
            this.prisma.hrRequest.count({ where: { status: { in: ['OPEN', 'IN_REVIEW'] } } }),
            this.prisma.hrExamAttempt.count({ where: { status: 'SUBMITTED' } }),
            this.prisma.leaveRequest.count({ where: { status: 'PENDING' } }),
            this.prisma.application.count({ where: { status: { in: OPEN_APPLICATIONS } } }),
            this.prisma.cadHandover.count({ where: { acknowledgedAt: null } }),
        ]);
        const tasks = [
            { key: 'reports_review', label: 'Berichte warten auf Prüfung', count: (reportsByStatus.SUBMITTED ?? 0) + (reportsByStatus.UNDER_REVIEW ?? 0), href: '/reports' },
            { key: 'reports_incomplete', label: 'Offene Berichte mit Fehlern (Qualitätsprüfer)', count: reportChecks.filter((r) => r.errors.length).length, href: '/quality' },
            { key: 'incidents_incomplete', label: 'Aktive Einsätze mit fehlenden Pflichtangaben', count: issues.filter((x) => x.errors.length).length, href: '/quality' },
            { key: 'incidents_unassigned', label: 'Aktive Einsätze ohne Einheit', count: incidentRows.filter((i) => !i.units.length).length, href: '/cad/incidents' },
            { key: 'wanted_hits', label: 'Fahndungstreffer zur Prüfung', count: hitsToReview, href: '/wanted?tab=hits' },
            { key: 'hr_requests', label: 'Offene Beförderungs-/Versetzungsanträge', count: hrRequests, href: '/promotions' },
            { key: 'exams_grade', label: 'Prüfungen warten auf Bewertung', count: examsToGrade, href: '/trainings' },
            { key: 'leave', label: 'Abmeldungen warten auf Entscheidung', count: leavePending, href: '/leave' },
            { key: 'applications', label: 'Offene Bewerbungen', count: applicationsOpen, href: '/applications' },
            { key: 'handover', label: 'Unbestätigte Schichtübergaben', count: handoverOpen, href: '/cad/handover' },
            { key: 'disruptions', label: 'Offene technische Störungen', count: disruptions.length, href: '/admin/integrations' },
        ];
        const critical = [
            ...incidentRows.filter((i) => CRITICAL_PRIORITIES.includes(i.priority) || i.status === 'CRITICAL').map((i) => ({ kind: 'INCIDENT', id: i.id, text: `${i.number} · ${i.title} (${i.priorityLabel}, ${i.statusLabel})${i.units.length ? '' : ' – keine Einheit'}` })),
            ...incidentRows.filter((i) => issueOf.get(i.id)?.errors.length).map((i) => ({ kind: 'MISSING', id: i.id, text: `${i.number}: ${issueOf.get(i.id).errors.map((e) => e.message).join(' ')}` })),
            ...calls.filter((c) => !c.incidentId).slice(0, 10).map((c) => ({ kind: 'CALL', id: c.id, text: `Notruf #${c.callNumber} ohne Einsatz${c.description ? `: ${c.description.slice(0, 80)}` : ''}` })),
            ...disruptions.filter((d) => d.alertedAt).map((d) => ({ kind: 'DISRUPTION', id: d.id, text: `Störung ${d.sourceName ?? d.source}${d.step ? ` (${d.step})` : ''}: ${d.message}` })),
        ];
        return {
            generatedAt,
            incidents: {
                asOf: generatedAt, source: 'CAD-Leitstelle (aktive Einsätze)', total: incidentRows.length,
                byPriority: count(incidentRows, (i) => i.priorityLabel), byStatus: count(incidentRows, (i) => i.statusLabel),
                unassigned: incidentRows.filter((i) => !i.units.length).length, items: incidentRows.slice(0, 50).map((i) => ({ ...i, errors: issueOf.get(i.id)?.errors ?? [], warnings: issueOf.get(i.id)?.warnings ?? [] })),
            },
            units: {
                asOf: generatedAt, source: 'CAD-Einheiten', total: unitRows.length, byStatus: count(unitRows, (u) => u.statusLabel),
                assigned: unitRows.filter((u) => u.current), unassigned: unitRows.filter((u) => !u.current && u.status !== 'OFF_DUTY'),
            },
            officers: {
                asOf: generatedAt, source: 'Dienststatus (laufende Schichten)', onDuty: officers.length, byStatus: count(officers, (o) => o.statusLabel),
                available: officers.filter((o) => o.status === 'ON_DUTY' && !o.unit).length, items: officers,
            },
            wanted: {
                asOf: generatedAt, source: 'Fahndungen (aktiv)', total: wanted.length, byPriority: count(wanted, (w) => w.priority), hitsToReview,
                expiringSoon: wanted.filter((w) => w.expiresAt && w.expiresAt.getTime() - now < 24 * 3_600_000).map((w) => ({ id: w.id, number: w.number, reason: w.reason, expiresAt: w.expiresAt })),
                newest: wanted.slice(0, 10).map((w) => ({ id: w.id, number: w.number, reason: w.reason, priority: w.priority, createdAt: w.createdAt })),
            },
            reports: {
                asOf: generatedAt, source: 'Einsatzberichte (offen)', visibleAll: seeAllReports, byStatus: reportsByStatus,
                incomplete: reportChecks.filter((r) => r.errors.length).slice(0, 30).map((r) => ({ id: r.id, number: r.number, title: r.title, status: r.status, errors: r.errors.map((e) => e.message) })),
            },
            calls: canErlc ? {
                asOf: generatedAt, source: 'ER:LC-Notrufe', enabled: servers.length > 0,
                servers: servers.map((s) => ({ id: s.id, name: s.name, status: s.status, lastSyncAt: s.lastSyncAt, emergencyCalls: s.features.includes('emergencyCalls'), lastError: s.status === 'CONNECTED' ? null : s.lastError })),
                open: calls.length, withoutIncident: calls.filter((c) => !c.incidentId).length, withoutPosition: calls.filter((c) => c.mapX === null).length,
                items: calls.slice(0, 20).map((c) => ({ id: c.id, callNumber: c.callNumber, description: c.description, location: c.positionDescriptor, startedAt: c.startedAt, incident: c.incident?.number ?? null, hasPosition: c.mapX !== null })),
            } : null,
            disruptions: { asOf: generatedAt, source: 'Technische Überwachung', items: disruptions },
            tasks: { asOf: generatedAt, source: 'Personal, Berichte, CAD, Bewerbungen', items: tasks },
            critical,
        };
    }
    /** Lagebericht als lesbarer Text (nur vorhandene Daten). */
    render(o, note) {
        const L = [];
        const line = (s = '') => L.push(s);
        line(`# Lagebericht – ${de(o.generatedAt)}`);
        line(`Datenstand: ${de(o.generatedAt)} · Quelle: Dashboard (CAD, Dienst, Fahndungen, Berichte${o.calls ? ', ER:LC' : ''}). Es sind ausschließlich erfasste Daten enthalten.`);
        if (note) {
            line();
            line(`> ${note.replace(/\n/g, '\n> ')}`);
        }
        line();
        line('## Personalsituation');
        line(`- Im Dienst: ${o.officers.onDuty} (${Object.entries(o.officers.byStatus).map(([k, v]) => `${k}: ${v}`).join(', ') || '—'})`);
        line(`- Verfügbar ohne Einheit: ${o.officers.available}`);
        line(`- Einheiten: ${o.units.total} gesamt, ${o.units.assigned.length} im Einsatz, ${o.units.unassigned.length} ohne Einsatz (nicht außer Dienst)`);
        for (const u of o.units.assigned)
            line(`  - ${u.callsign} → ${u.current.number}${u.crew.length ? ` (${u.crew.join(', ')})` : ''}`);
        line();
        line('## Offene Einsätze');
        if (!o.incidents.total)
            line('- Keine aktiven Einsätze.');
        for (const i of o.incidents.items)
            line(`- ${i.number} · ${i.title} – ${i.priorityLabel}, ${i.statusLabel}, ${i.location ?? 'ohne Ort'}, Einheiten: ${i.units.join(', ') || 'keine'}, seit ${i.ageMinutes} min${i.errors.length ? ` ⚠️ ${i.errors.map((e) => e.message).join(' ')}` : ''}`);
        if (o.incidents.total > o.incidents.items.length)
            line(`- … und ${o.incidents.total - o.incidents.items.length} weitere`);
        if (o.calls) {
            line();
            line('## Notrufe (ER:LC)');
            for (const s of o.calls.servers)
                line(`- ${s.name}: ${s.status}, letzte Synchronisierung ${de(s.lastSyncAt)}${s.emergencyCalls ? '' : ' (Notrufe nicht freigegeben)'}`);
            line(`- Offen: ${o.calls.open}, ohne Einsatz: ${o.calls.withoutIncident}, ohne genaue Position: ${o.calls.withoutPosition}`);
        }
        line();
        line('## Aktive Fahndungen');
        line(`- Aktiv: ${o.wanted.total}${Object.keys(o.wanted.byPriority).length ? ` (${Object.entries(o.wanted.byPriority).map(([k, v]) => `${k}: ${v}`).join(', ')})` : ''}, Treffer zur Prüfung: ${o.wanted.hitsToReview}`);
        for (const w of o.wanted.expiringSoon)
            line(`  - läuft bald ab: ${w.number ?? '—'} · ${w.reason} (${de(w.expiresAt)})`);
        line();
        line('## Ausstehende Berichte');
        line(`- ${Object.entries(o.reports.byStatus).map(([k, v]) => `${(0, shared_1.statusLabel)(k)}: ${v}`).join(', ') || 'keine offenen Berichte'}`);
        for (const r of o.reports.incomplete)
            line(`  - ${r.number} · ${r.title}: ${r.errors.join(' ')}`);
        line();
        line('## Technische Störungen');
        if (!o.disruptions.items.length)
            line('- Keine offenen Störungen.');
        for (const d of o.disruptions.items)
            line(`- ${d.sourceName ?? d.source}${d.step ? ` (${d.step})` : ''}: ${d.message} – ${d.count}× seit ${de(d.firstAt)}${d.acknowledgedAt ? ' (quittiert)' : ''}`);
        line();
        line('## Offene Aufgaben der Führungsebene');
        const open = o.tasks.items.filter((t) => t.count > 0);
        if (!open.length)
            line('- Keine offenen Aufgaben.');
        for (const t of open)
            line(`- ${t.label}: ${t.count}`);
        return L.join('\n');
    }
    // ───────────── KI-Lageeinschätzung ─────────────
    /** Status für das Dashboard: eingerichtet? letzte Einschätzung? (löst nie einen KI-Aufruf aus) */
    aiState() {
        return { ...this.ai.state(), running: !!this.aiInflight, briefing: this.lastAi };
    }
    /**
     * KI-Einschätzung der aktuellen Lage. Eine frische Einschätzung (< 2 Min.) wird wiederverwendet; gleichzeitige Anfragen
     * teilen sich einen Aufruf. Übermittelt werden nur Lagedaten ohne Namen von Beamten.
     */
    async aiBriefing(actor, opts = {}) {
        const age = this.lastAi ? Date.now() - new Date(this.lastAi.generatedAt).getTime() : Infinity;
        if (this.lastAi && (age < AI_MIN_GAP_MS || (!opts.force && age < AI_REUSE_MS)))
            return { ...this.lastAi, reused: true };
        if (this.aiInflight)
            return { ...(await this.aiInflight), reused: true };
        const c = this.ai.reserve();
        const run = (async () => {
            const data = await this.overview(actor);
            const input = (0, situation_ai_1.buildSituationAiInput)(data, c.maxInputChars);
            const by = actor.userId ? (await this.prisma.user.findUnique({ where: { id: actor.userId }, select: { displayName: true } }))?.displayName ?? null : null;
            const started = Date.now();
            const out = await this.ai.run(c, { system: situation_ai_1.SITUATION_AI_SYSTEM_PROMPT, user: `Aktuelle Lagedaten (JSON):\n${input.text}`, schema: situation_ai_1.SITUATION_AI_SCHEMA, temperature: 0.3, maxOutputTokens: 4096 }, situation_ai_1.parseSituationAi);
            await this.audit.record(actor, { action: 'situation.ai.briefing', module: 'cad', entityType: 'Situation', entityId: 'ai', after: { model: out.model, level: out.result.lage, chars: input.text.length, truncated: input.truncated, ms: Date.now() - started } });
            return { result: out.result, model: out.model, provider: c.provider, generatedAt: new Date().toISOString(), dataAsOf: data.generatedAt, truncated: input.truncated, requestedBy: by };
        })();
        this.aiInflight = run;
        try {
            this.lastAi = await run;
            return { ...this.lastAi, reused: false };
        }
        catch (e) {
            this.log.warn(`KI-Lageeinschätzung fehlgeschlagen: ${e instanceof errors_1.AppError ? e.code : e instanceof Error ? e.name : 'unknown'}`);
            throw e;
        }
        finally {
            this.aiInflight = null;
        }
    }
    async createReport(actor, note, withAi = false) {
        const data = await this.overview(actor);
        let text = this.render(data, note);
        if (withAi) {
            const b = await this.aiBriefing(actor);
            text += `\n\n${(0, situation_ai_1.renderSituationAi)(b.result, { model: b.model, at: de(b.generatedAt) })}`;
        }
        const row = await this.prisma.situationReport.create({ data: { number: (0, numbering_1.makeNumber)('L'), data: data, text, note: note ?? null, createdById: actor.userId } });
        await this.audit.record(actor, { action: 'situation.report.create', module: 'cad', entityType: 'SituationReport', entityId: row.id, after: { number: row.number } });
        return { id: row.id, number: row.number, createdAt: row.createdAt, text };
    }
    async listReports() {
        const rows = await this.prisma.situationReport.findMany({ orderBy: { createdAt: 'desc' }, take: 100, select: { id: true, number: true, note: true, createdAt: true, createdById: true } });
        const names = new Map((await this.prisma.user.findMany({ where: { id: { in: [...new Set(rows.map((r) => r.createdById))] } }, select: { id: true, displayName: true } })).map((u) => [u.id, u.displayName]));
        return rows.map((r) => ({ ...r, createdBy: names.get(r.createdById) ?? '—' }));
    }
    async getReport(id) {
        const r = await this.prisma.situationReport.findUnique({ where: { id } });
        if (!r)
            throw new errors_1.AppError('NOT_FOUND', 'Lagebericht nicht gefunden.');
        const by = await this.prisma.user.findUnique({ where: { id: r.createdById }, select: { displayName: true } });
        return { ...r, createdBy: by?.displayName ?? '—' };
    }
};
exports.SituationService = SituationService;
exports.SituationService = SituationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, audit_service_1.AuditService, permission_service_1.PermissionService,
        cad_service_1.CadService, cad_config_service_1.CadConfigService, quality_service_1.QualityService])
], SituationService);
//# sourceMappingURL=situation.service.js.map