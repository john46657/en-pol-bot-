import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, login, makeUser, registerServer } from './helpers';
import type { PrismaService } from '../src/prisma/prisma.service';
import { OwnerPremiumService } from '../src/owner-monitor/owner-premium.service';

const OWNER = '123123123123123124';
const GUILD = '777777777777777701';
const GUILD2 = '777777777777777702';
let app: INestApplication; let prisma: PrismaService;
const realFetch = globalThis.fetch;
type Agent = ReturnType<typeof request.agent>;
let owner: Agent; let admin: Agent; let member: Agent;
const P = '/api/v1';

beforeAll(async () => {
  process.env.DISCORD_TOKEN = `${Buffer.from('999999999999999998').toString('base64')}.xxxxxx.yyyyyyyyyyyyyyyyyyyyyyyy`;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (!url.startsWith('https://discord.com/')) return realFetch(input, init);
    if (url.endsWith('/oauth2/applications/@me')) return new Response(JSON.stringify({ id: '999999999999999998', owner: { id: OWNER }, team: null }), { status: 200, headers: { 'content-type': 'application/json' } });
    // Mitgliedschaftsprüfung des Discord-Logins: der Owner ist auf beiden Servern
    if (/\/guilds\/\d+\/members\/\d+$/.test(url)) return new Response(JSON.stringify({ user: { id: OWNER, username: 'owner' }, roles: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
    return new Response('{}', { status: 404 });
  });
  ({ app, prisma } = await createTestApp());
  const o = await makeUser(prisma, 'pr_owner', ['System Administrator']);
  await prisma.discordLink.create({ data: { userId: o.id, discordId: OWNER } });
  const a = await makeUser(prisma, 'pr_admin', ['System Administrator']);
  const m = await makeUser(prisma, 'pr_member', []);
  await registerServer(prisma, GUILD, [o.id, a.id, m.id], 'Premium-Testserver');
  await registerServer(prisma, GUILD2, [o.id, a.id], 'Zweiter Server');
  owner = (await login(app, 'pr_owner')).agent;
  admin = (await login(app, 'pr_admin')).agent;
  member = (await login(app, 'pr_member')).agent;
});
afterAll(async () => {
  // gemeinsame Test-Datenbank: Premium-Sperren und die Testserver würden spätere Testdateien beeinflussen
  await prisma.systemSetting.deleteMany({ where: { key: { in: ['owner.premium', 'owner.banner'] } } });
  await prisma.role.deleteMany({ where: { guildId: { in: [GUILD, GUILD2] } } });
  await prisma.discordServer.deleteMany({ where: { guildId: { in: [GUILD, GUILD2] } } });
  app.get(OwnerPremiumService).reset();
  vi.restoreAllMocks(); delete process.env.DISCORD_TOKEN; await app.close();
});

const reset = () => app.get(OwnerPremiumService).reset();

describe('Owner-Premium', () => {
  it('nur der Bot-Owner (Systemadmin ohne Owner → 404)', async () => {
    expect((await admin.get(`${P}/owner/premium`)).status).toBe(404);
    expect((await admin.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD], action: 'grant', tier: 'premium', days: 30 })).status).toBe(404);
    expect((await member.get(`${P}/owner/premium`)).status).toBe(403);
    const r = await owner.get(`${P}/owner/premium`);
    expect(r.status).toBe(200);
    expect(r.body.servers.map((s: { guildId: string }) => s.guildId)).toEqual(expect.arrayContaining([GUILD, GUILD2]));
    expect(r.body.modules.some((m: { key: string }) => m.key === 'core')).toBe(false);
  });

  it('ohne gesperrte Module ändert Premium nichts; gesperrtes Modul ist ohne Premium aus (API + Profil)', async () => {
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).not.toBe(403);
    expect((await owner.put(`${P}/owner/premium/modules`).send({ locked: { cad: 'premium', core: 'premium' } })).status).toBe(400);
    expect((await owner.put(`${P}/owner/premium/modules`).send({ locked: { cad: 'premium', support: 'premium_plus' } })).status).toBe(200);
    reset();
    const denied = await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD);
    expect(denied.status).toBe(403);
    expect(denied.body.details?.reason).toBe('MODULE_DISABLED');
    const me = await admin.get(`${P}/auth/me`).set('x-guild-id', GUILD);
    expect(me.body.modulesPremium.sort()).toEqual(['cad', 'support']);
    expect(me.body.modulesOff).toEqual(expect.arrayContaining(['cad', 'support']));
  });

  it('Vergabe an mehrere Server, Stufe zählt, Verlängern und Entziehen mit Verlauf', async () => {
    const g = await owner.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD, GUILD2], action: 'grant', tier: 'premium', days: 30, note: 'Test' });
    expect(g.status).toBe(200);
    expect(g.body.results.every((r: { ok: boolean }) => r.ok)).toBe(true);
    reset();
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(200);
    const st = await admin.get(`${P}/premium/status`).set('x-guild-id', GUILD);
    expect(st.body).toMatchObject({ tierLabel: 'Premium', locked: ['support'] });
    expect(st.body.state.daysLeft).toBe(30);

    const e = await owner.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD], action: 'extend', days: 10, tier: 'premium_plus' });
    expect(e.status).toBe(200);
    reset();
    const st2 = await admin.get(`${P}/premium/status`).set('x-guild-id', GUILD);
    expect(st2.body).toMatchObject({ tierLabel: 'Premium+', locked: [] });
    expect(st2.body.state.daysLeft).toBe(40);

    expect((await owner.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD2], action: 'revoke', days: null })).status).toBe(200);
    const ov = await owner.get(`${P}/owner/premium`);
    expect(ov.body.history.map((h: { action: string }) => h.action).slice(0, 3)).toEqual(['revoke', 'extend', 'grant']);
    expect(ov.body.summary.active).toBe(1);
  });

  it('abgelaufenes Premium sperrt wieder', async () => {
    const d = (await prisma.systemSetting.findUnique({ where: { key: 'owner.premium' } }))!.value as { servers: Record<string, { expiresAt: string | null }> };
    d.servers[GUILD]!.expiresAt = new Date(Date.now() - 1000).toISOString();
    await prisma.systemSetting.update({ where: { key: 'owner.premium' }, data: { value: d } });
    reset();
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(403);
    const ov = await owner.get(`${P}/owner/premium`);
    expect(ov.body.servers.find((s: { guildId: string }) => s.guildId === GUILD).state.expired).toBe(true);
  });

  it('Codes: Klartext nur einmal, einlösen nur mit modules.manage, nur einmal', async () => {
    const c = await owner.post(`${P}/owner/premium/codes`).send({ tier: 'premium', days: 14, count: 2, note: 'Gewinnspiel' });
    expect(c.status).toBe(201);
    expect(c.body.codes).toHaveLength(2);
    const [code, other] = c.body.codes as string[];
    expect(code).toMatch(/^PREM-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    const ov = await owner.get(`${P}/owner/premium`);
    expect(JSON.stringify(ov.body)).not.toContain(code);
    expect(ov.body.summary.openCodes).toBe(2);

    expect((await member.post(`${P}/premium/redeem`).set('x-guild-id', GUILD).send({ code })).status).toBe(403);
    expect((await admin.post(`${P}/premium/redeem`).set('x-guild-id', GUILD).send({ code: 'PREM-XXXX-XXXX-XXXX' })).status).toBe(400);
    const r = await admin.post(`${P}/premium/redeem`).set('x-guild-id', GUILD).send({ code: code!.toLowerCase().replace(/-/g, ' ') });
    expect(r.status).toBe(200);
    expect(r.body.state.daysLeft).toBe(14);
    reset();
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(200);
    expect((await admin.post(`${P}/premium/redeem`).set('x-guild-id', GUILD).send({ code })).status).toBe(400);

    const list = (await owner.get(`${P}/owner/premium`)).body.codes as { id: string; usedByName: string | null; hint: string }[];
    expect(list.find((x) => x.hint === code!.slice(-4))?.usedByName).toBe('Premium-Testserver');
    const open = list.find((x) => x.hint === other!.slice(-4))!;
    expect((await owner.delete(`${P}/owner/premium/codes/${open.id}`)).status).toBe(204);
    expect((await admin.post(`${P}/premium/redeem`).set('x-guild-id', GUILD2).send({ code: other })).status).toBe(400);
  });

  it('Mitteilung in allen Dashboards: setzen, ablaufen, löschen', async () => {
    expect((await admin.put(`${P}/owner/banner`).send({ text: 'x', level: 'info', until: null })).status).toBe(404);
    expect((await owner.put(`${P}/owner/banner`).send({ text: 'Wartung heute 22 Uhr', level: 'warning', until: null })).status).toBe(200);
    expect((await member.get(`${P}/premium/banner`)).body.banner).toMatchObject({ text: 'Wartung heute 22 Uhr', level: 'warning' });
    await owner.put(`${P}/owner/banner`).send({ text: 'alt', level: 'info', until: new Date(Date.now() - 1000).toISOString() });
    expect((await member.get(`${P}/premium/banner`)).body.banner).toBeNull();
    expect((await owner.delete(`${P}/owner/banner`)).status).toBe(200);
    expect((await member.get(`${P}/premium/banner`)).body.banner).toBeNull();
  });
});
