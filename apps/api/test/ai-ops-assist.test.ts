import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { createTestApp, login, makeUser } from './helpers';
import type { PrismaService } from '../src/prisma/prisma.service';
import { setAiProviderFactory, type AiGenerateRequest } from '../src/applications/ai-review/ai-provider';
import { buildSituationAiInput, parseSituationAi } from '../src/situation/situation-ai';

/** KI-Unterstützung für Lageassistent und Leitstelle – der KI-Anbieter wird durch einen Test-Anbieter ersetzt. */
let app: INestApplication; let prisma: PrismaService;
type Agent = Awaited<ReturnType<typeof login>>['agent'];
let admin: Agent, member: Agent, nobody: Agent;
const calls: AiGenerateRequest[] = [];
let reply: (req: AiGenerateRequest) => string = () => '{}';

beforeAll(async () => {
  process.env.AI_REVIEW_MAX_RETRIES = '0';
  ({ app, prisma } = await createTestApp());
  await makeUser(prisma, 'aio_admin', ['System Administrator']);
  await makeUser(prisma, 'aio_member', ['Police Member']);
  admin = (await login(app, 'aio_admin')).agent;
  member = (await login(app, 'aio_member')).agent;
  await makeUser(prisma, 'aio_nobody', []);
  nobody = (await login(app, 'aio_nobody')).agent;
  setAiProviderFactory(() => ({ name: 'test', model: 'test-model', generate: async (req) => { calls.push(req); return { text: reply(req), model: 'test-model' }; } }));
});
afterAll(async () => { setAiProviderFactory(null); await app.close(); });

describe('KI-Lageeinschätzung', () => {
  it('ohne Anbieter: verständlicher Hinweis, kein Aufruf', async () => {
    setAiProviderFactory(() => null);
    const s = await admin.get('/api/v1/situation/ai');
    expect(s.body).toMatchObject({ available: false });
    expect((await admin.post('/api/v1/situation/ai').send({})).status).toBe(503);
    setAiProviderFactory(() => ({ name: 'test', model: 'test-model', generate: async (req) => { calls.push(req); return { text: reply(req), model: 'test-model' }; } }));
  });

  it('erstellt eine Einschätzung aus den Lagedaten ohne Namen von Beamten und hängt sie an den Lagebericht', async () => {
    const u = await prisma.user.findFirstOrThrow({ where: { username: 'aio_member' } });
    await prisma.user.update({ where: { id: u.id }, data: { displayName: 'Geheimer Beamtenname' } });
    await prisma.dutySession.create({ data: { userId: u.id, status: 'ON_DUTY', startedAt: new Date() } });
    await admin.post('/api/v1/cad/incidents').send({ title: 'Banküberfall Innenstadt', priority: 'HIGH' });
    reply = () => JSON.stringify({ lage: 'ANGESPANNT', zusammenfassung: 'Ein Banküberfall ohne Einheit.', prioritaeten: [{ titel: 'Einheit zum Banküberfall', begruendung: 'Keine Kräfte vor Ort', bezug: null }], risiken: ['Zu wenig freie Kräfte'], empfehlungen: ['Kräfte nachalarmieren'], datenluecken: [] });
    calls.length = 0;
    const r = await admin.post('/api/v1/situation/ai').send({});
    expect(r.status).toBe(200);
    expect(r.body.result).toMatchObject({ lage: 'ANGESPANNT', empfehlungen: ['Kräfte nachalarmieren'] });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.user).toContain('Banküberfall Innenstadt');
    expect(calls[0]!.user).not.toContain('Geheimer Beamtenname');
    expect(calls[0]!.schema).toBeTruthy();
    // frisches Ergebnis wird wiederverwendet
    const again = await admin.post('/api/v1/situation/ai').send({});
    expect(again.body.reused).toBe(true);
    expect(calls).toHaveLength(1);
    expect((await admin.get('/api/v1/situation/ai')).body.briefing.result.lage).toBe('ANGESPANNT');
    const rep = await admin.post('/api/v1/situation/reports').send({ ai: true });
    expect(rep.status).toBe(201);
    expect(rep.body.text).toContain('## KI-Lageeinschätzung');
    expect(rep.body.text).toContain('Kräfte nachalarmieren');
  });

  it('ungültige KI-Antwort → Fehler, nichts wird gespeichert; ohne Recht kein Zugriff', async () => {
    reply = () => 'kein json';
    const r = await admin.post('/api/v1/situation/ai').send({ force: true });
    expect(r.status).toBe(503);
    expect((await member.post('/api/v1/situation/ai').send({})).status).toBe(403);
  });

  it('Parser und Eingabe-Kürzung', () => {
    expect(parseSituationAi('```json\n{"lage":"erhöht","zusammenfassung":"x","prioritaeten":[],"risiken":[1,"a"],"empfehlungen":[],"datenluecken":[]}\n```')).toMatchObject({ ok: true, result: { lage: 'ERHOEHT', risiken: ['a'] } });
    expect(parseSituationAi('{"lage":"PANIK"}').ok).toBe(false);
    const items = Array.from({ length: 50 }, (_, i) => ({ number: `E-${i}`, title: 'x'.repeat(100), priorityLabel: 'Hoch', statusLabel: 'Neu', location: null, units: [], ageMinutes: 1, hasPosition: false, errors: [] }));
    const o = { generatedAt: 'now', incidents: { total: 50, unassigned: 50, byPriority: {}, byStatus: {}, items }, units: { total: 0, byStatus: {}, assigned: [], unassigned: [] }, officers: { onDuty: 0, available: 0, byStatus: {} }, wanted: { total: 0, byPriority: {}, hitsToReview: 0, expiringSoon: [] }, reports: { byStatus: {}, incomplete: [] }, calls: null, disruptions: { items: [] }, tasks: { items: [] }, critical: [] };
    const small = buildSituationAiInput(o, 2_000);
    expect(small.truncated).toBe(true);
    expect(small.text.length).toBeLessThanOrEqual(2_000);
  });
});

describe('KI-Einsatzassistent (Leitstelle)', () => {
  it('schlägt nur gültige Einstufungen und freie Einheiten vor und ändert selbst nichts', async () => {
    const inc = (await admin.post('/api/v1/cad/incidents').send({ title: 'Schlägerei am Hafen', priority: 'LOW', mapX: 0, mapZ: 0 })).body;
    const near = (await admin.post('/api/v1/cad/units').send({ callsign: 'KI-11', status: 'AVAILABLE' })).body;
    await prisma.unit.update({ where: { id: near.id }, data: { mapX: 10, mapZ: 0 } });
    reply = () => JSON.stringify({ zusammenfassung: 'Schlägerei, mehrere Beteiligte.', prioritaet: 'HIGH', einsatzart: 'GIBT_ES_NICHT', stichwort: 'Körperverletzung', einheiten: [{ rufname: 'ki-11', begruendung: 'Am nächsten' }, { rufname: 'ERFUNDEN-1', begruendung: 'x' }], naechste_schritte: ['Zweite Streife'], funkspruch: 'KI-11, Schlägerei am Hafen.', hinweise: ['Eigensicherung'] });
    calls.length = 0;
    const r = await admin.post(`/api/v1/cad/incidents/${inc.id}/ai`).send({});
    expect(r.status).toBe(200);
    expect(r.body.priority?.key).toBe('HIGH');
    expect(r.body.type).toBeNull();
    expect(r.body.units).toEqual([expect.objectContaining({ callsign: 'KI-11', distance: 10 })]);
    expect(r.body.radio).toContain('KI-11');
    expect(calls[0]!.user).toContain('Schlägerei am Hafen');
    const after = await admin.get(`/api/v1/cad/incidents/${inc.id}`);
    expect(after.body.priority).toBe('LOW');
    expect(after.body.units).toHaveLength(0);
    // unveränderter Einsatz → zwischengespeichert
    await admin.post(`/api/v1/cad/incidents/${inc.id}/ai`).send({});
    expect(calls).toHaveLength(1);
    expect((await nobody.post(`/api/v1/cad/incidents/${inc.id}/ai`).send({})).status).toBe(403);
  });
});
