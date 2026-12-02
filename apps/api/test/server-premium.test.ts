import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { createTestApp, login, makeUser, registerServer } from './helpers';
import type { PrismaService } from '../src/prisma/prisma.service';
import { AuthorizationService } from '../src/authz/authorization.service';

const OWNER_DISCORD = '123456789012345678';
const GUILD = '700000000000000001';
const GUILD_B = '700000000000000002';
let app: INestApplication; let prisma: PrismaService;
type Agent = Awaited<ReturnType<typeof login>>['agent'];
let owner: Agent, admin: Agent, member: Agent;
let serverId = '';

beforeAll(async () => {
  process.env.BOT_OWNER_ID = OWNER_DISCORD;
  ({ app, prisma } = await createTestApp());
  const o = await makeUser(prisma, 'prem_owner', ['System Administrator']);
  const a = await makeUser(prisma, 'prem_admin', ['System Administrator']);
  const m = await makeUser(prisma, 'prem_member', ['Police Member']);
  await prisma.discordLink.create({ data: { userId: o.id, discordId: OWNER_DISCORD } });
  serverId = (await registerServer(prisma, GUILD, [o.id, a.id, m.id])).id;
  await registerServer(prisma, GUILD_B, [o.id, a.id, m.id]);
  owner = (await login(app, 'prem_owner')).agent;
  admin = (await login(app, 'prem_admin')).agent;
  member = (await login(app, 'prem_member')).agent;
});
afterAll(async () => {
  // gemeinsame Test-Datenbank: Premium-Sperre und Premium-Daten nicht für spätere Testdateien stehen lassen
  await prisma.systemSetting.deleteMany({ where: { key: 'premium.config' } });
  await prisma.premiumRedemption.deleteMany({});
  await prisma.premiumCode.deleteMany({});
  await prisma.serverPremium.deleteMany({});
  delete process.env.BOT_OWNER_ID;
  await app.close();
});

const fresh = () => app.get(AuthorizationService).invalidate();

describe('Premium-Abo je Server', () => {
  it('Owner-Endpunkte gibt es nur für den Bot-Owner (sonst 404)', async () => {
    expect((await admin.get('/api/v1/owner/premium')).status).toBe(404);
    expect((await member.put('/api/v1/owner/premium/config').send({ enabled: true, modules: ['cad'], remindDays: 7 })).status).toBe(404);
    const r = await owner.get('/api/v1/owner/premium');
    expect(r.status).toBe(200);
    expect(r.body.config.enabled).toBe(false);
    expect(r.body.eligibleModules.map((m: { key: string }) => m.key)).not.toContain('core');
  });

  it('ohne aktive Sperre bleibt alles frei (bestehende Server verlieren nichts)', async () => {
    expect((await member.get('/api/v1/cad/incidents').set('x-guild-id', GUILD)).status).not.toBe(403);
  });

  it('Sperre an: Premium-Modul ist ohne Premium gesperrt – mit eigener Begründung', async () => {
    const c = await owner.put('/api/v1/owner/premium/config').send({ enabled: true, modules: ['cad', 'core'], info: 'Premium beim Owner anfragen', link: 'https://example.org/premium', remindDays: 7 });
    expect(c.status).toBe(400); // Systemmodul
    expect((await owner.put('/api/v1/owner/premium/config').send({ enabled: true, modules: ['cad'], info: 'Premium beim Owner anfragen', link: 'https://example.org/premium', remindDays: 7 })).status).toBe(200);
    fresh();
    const r = await member.get('/api/v1/cad/incidents').set('x-guild-id', GUILD);
    expect(r.status).toBe(403);
    expect(r.body.details.reason).toBe('PREMIUM_REQUIRED');
    const me = await member.get('/api/v1/auth/me').set('x-guild-id', GUILD);
    expect(me.body.modulesPremium).toContain('cad');
    expect(me.body.modulesOff).toContain('cad');
    const st = await member.get('/api/v1/premium').set('x-guild-id', GUILD);
    expect(st.body).toMatchObject({ active: false, enforced: true, info: 'Premium beim Owner anfragen' });
    expect(st.body.modules).toEqual([{ key: 'cad', name: 'CAD-Leitstelle', locked: true }]);
  });

  it('Owner vergibt Premium → frei; Verlängern ab bisherigem Ende; Entziehen sperrt wieder', async () => {
    const g = await owner.post(`/api/v1/owner/premium/servers/${serverId}`).send({ days: 30, note: 'Test' });
    expect(g.status).toBe(201);
    fresh();
    expect((await member.get('/api/v1/cad/incidents').set('x-guild-id', GUILD)).status).toBe(200);
    // anderer Server bleibt gesperrt (Server sind getrennt)
    expect((await member.get('/api/v1/cad/incidents').set('x-guild-id', GUILD_B)).status).toBe(403);
    const first = Date.parse(g.body.expiresAt);
    const g2 = await owner.post(`/api/v1/owner/premium/servers/${serverId}`).send({ days: 10 });
    expect(Date.parse(g2.body.expiresAt) - first).toBe(10 * 86_400_000);
    expect((await owner.delete(`/api/v1/owner/premium/servers/${serverId}`)).status).toBe(200);
    fresh();
    expect((await member.get('/api/v1/cad/incidents').set('x-guild-id', GUILD)).status).toBe(403);
    expect((await owner.delete(`/api/v1/owner/premium/servers/${serverId}`)).status).toBe(409);
  });

  it('Codes: Klartext nur einmal, nur Hash gespeichert; Einlösen nur mit modules.manage', async () => {
    const r = await owner.post('/api/v1/owner/premium/codes').send({ count: 2, days: 14, maxUses: 1, validDays: 30, note: 'Gewinnspiel' });
    expect(r.status).toBe(201);
    const [code, code2] = r.body.codes as string[];
    expect(code).toMatch(/^PREM-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    const stored = await prisma.premiumCode.findMany();
    expect(JSON.stringify(stored)).not.toContain(code!.slice(5));
    const list = await owner.get('/api/v1/owner/premium');
    expect(list.body.codes[0].code).toMatch(/^PREM-••••-••••-/);

    expect((await member.post('/api/v1/premium/redeem').set('x-guild-id', GUILD).send({ code })).status).toBe(403);
    const bad = await admin.post('/api/v1/premium/redeem').set('x-guild-id', GUILD).send({ code: 'PREM-AAAA-BBBB-CCCC' });
    expect(bad.status).toBe(400);
    // Kleinschreibung/Leerzeichen gehen
    const ok = await admin.post('/api/v1/premium/redeem').set('x-guild-id', GUILD).send({ code: code!.toLowerCase().replace(/-/g, ' ') });
    expect(ok.status).toBe(201);
    expect(ok.body).toMatchObject({ ok: true, permanent: false, added: '14 Tage' });
    fresh();
    expect((await member.get('/api/v1/cad/incidents').set('x-guild-id', GUILD)).status).toBe(200);
    // verbraucht: weder hier noch auf anderem Server nochmal
    expect((await admin.post('/api/v1/premium/redeem').set('x-guild-id', GUILD).send({ code })).status).toBe(400);
    expect((await admin.post('/api/v1/premium/redeem').set('x-guild-id', GUILD_B).send({ code })).status).toBe(400);
    // gesperrter Code geht nicht
    const id2 = (await owner.get('/api/v1/owner/premium')).body.codes.find((c: { state: string }) => c.state === 'OPEN').id;
    expect((await owner.delete(`/api/v1/owner/premium/codes/${id2}`)).body.state).toBe('REVOKED');
    expect((await admin.post('/api/v1/premium/redeem').set('x-guild-id', GUILD_B).send({ code: code2 })).status).toBe(400);
    expect(await prisma.auditLog.count({ where: { action: 'premium.redeem', result: 'FAILED' } })).toBeGreaterThanOrEqual(3);
  });

  it('Mehrfach-Code: gleichzeitiges Einlösen zählt nie über maxUses hinaus', async () => {
    const { codes: [code] } = (await owner.post('/api/v1/owner/premium/codes').send({ count: 1, days: null, maxUses: 1, validDays: null })).body as { codes: string[] };
    const rs = await Promise.all([GUILD_B, GUILD].map((g) => admin.post('/api/v1/premium/redeem').set('x-guild-id', g).send({ code })));
    expect(rs.filter((r) => r.status === 201)).toHaveLength(1);
    const c = await prisma.premiumCode.findFirstOrThrow({ where: { days: null } });
    expect(c.uses).toBe(1);
  });

  it('ohne gewählten Server per guildId – Recht wird auf GENAU diesem Server geprüft', async () => {
    expect((await member.get('/api/v1/premium').query({ guildId: GUILD_B })).status).toBe(200);
    expect((await member.post('/api/v1/premium/redeem').send({ code: 'PREM-AAAA-BBBB-CCCC', guildId: GUILD_B })).status).toBe(403);
    // gewählter Server ≠ angefragter Server → abgelehnt
    expect((await admin.get('/api/v1/premium').set('x-guild-id', GUILD).query({ guildId: GUILD_B })).status).toBe(403);
    expect((await admin.get('/api/v1/premium')).status).toBe(400);
  });

  it('Extras: KI-Prüfung, Grenzen und Bot-Stand nur ohne Premium gesperrt', async () => {
    await prisma.serverPremium.deleteMany({});
    expect((await owner.put('/api/v1/owner/premium/config').send({ enabled: true, modules: [], remindDays: 7, extras: ['ai_review', 'limits', 'branding', 'nope'], freeLimits: { ticketPanels: 0, ticketCategories: 0, mbTemplates: 0 } })).status).toBe(400);
    expect((await owner.put('/api/v1/owner/premium/config').send({ enabled: true, modules: [], remindDays: 7, extras: ['ai_review', 'limits', 'branding'], freeLimits: { ticketPanels: 0, ticketCategories: 0, mbTemplates: 0 } })).status).toBe(200);
    fresh();
    // Bot erfährt, welche Extras fehlen
    const bot = await app.get(AuthorizationService).premiumBlockedExtras(GUILD);
    expect([...bot].sort()).toEqual(['ai_review', 'branding', 'limits']);
    // Grenzen: ohne Premium bei 0 erlaubten Panels/Vorlagen gesperrt
    const panel = await admin.post('/api/v1/support-tickets/panels').set('x-guild-id', GUILD).send({ name: 'Premium-Test', style: 'BUTTONS', categoryIds: [] });
    expect(panel.status).toBe(403);
    expect(panel.body.details.reason).toBe('PREMIUM_REQUIRED');
    const tpl = await admin.post('/api/v1/message-builder/documents').set('x-guild-id', GUILD).send({ kind: 'TEMPLATE', name: 'Vorlage' });
    expect(tpl.status).toBe(403);
    // Entwürfe sind keine Vorlagen → frei
    expect((await admin.post('/api/v1/message-builder/documents').set('x-guild-id', GUILD).send({ kind: 'DRAFT', name: 'Entwurf' })).status).toBe(201);
    // KI-Status meldet „Premium nötig“
    const ai = await admin.get('/api/v1/application-ai-review/status').set('x-guild-id', GUILD);
    expect(ai.body.premiumRequired).toBe(true);
    // Status für den Server listet die Extras
    const st = await member.get('/api/v1/premium').set('x-guild-id', GUILD);
    expect(st.body.extras.map((e: { key: string; locked: boolean }) => `${e.key}:${e.locked}`)).toEqual(['ai_review:true', 'limits:true', 'branding:true']);
    expect(st.body.freeLimits).toHaveLength(3);
    // mit Premium: alles frei
    await owner.post(`/api/v1/owner/premium/servers/${serverId}`).send({ days: 7 });
    fresh();
    expect((await admin.post('/api/v1/support-tickets/panels').set('x-guild-id', GUILD).send({ name: 'Premium-Test', style: 'BUTTONS', categoryIds: [] })).status).toBe(201);
    expect((await admin.post('/api/v1/message-builder/documents').set('x-guild-id', GUILD).send({ kind: 'TEMPLATE', name: 'Vorlage' })).status).toBe(201);
    expect((await admin.get('/api/v1/application-ai-review/status').set('x-guild-id', GUILD)).body.premiumRequired).toBe(false);
    expect((await app.get(AuthorizationService).premiumBlockedExtras(GUILD)).size).toBe(0);
    // Sperre aus → nie etwas gesperrt
    await prisma.serverPremium.deleteMany({});
    await owner.put('/api/v1/owner/premium/config').send({ enabled: false, modules: [], remindDays: 7 });
    fresh();
    expect((await app.get(AuthorizationService).premiumBlockedExtras(GUILD)).size).toBe(0);
    await owner.put('/api/v1/owner/premium/config').send({ enabled: true, modules: ['cad'], remindDays: 7 });
  });

  it('Modulliste der Server-Verwaltung zeigt die Premium-Sperre', async () => {
    await prisma.serverPremium.deleteMany({});
    fresh();
    const r = await admin.get(`/api/v1/servers/${serverId}/modules`);
    expect(r.body.find((m: { key: string }) => m.key === 'cad').premiumLocked).toBe(true);
    expect(r.body.find((m: { key: string }) => m.key === 'mdt').premiumLocked).toBe(false);
  });
});
