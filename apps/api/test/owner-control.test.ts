import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, login, makeUser, registerServer } from './helpers';
import type { PrismaService } from '../src/prisma/prisma.service';
import { OwnerPremiumService } from '../src/owner-monitor/owner-premium.service';
import { invalidateControl } from '../src/owner-monitor/control-store';

const OWNER = '123123123123123125';
const BAD = '456456456456456456';
const GUILD = '777777777777777711';
const GUILD2 = '777777777777777712';
const BOT_TOKEN = 'control-test-bot-token-0123456789abcdef';
let app: INestApplication; let prisma: PrismaService;
const realFetch = globalThis.fetch;
const dms: { url: string; body: { embeds?: { description?: string }[] } }[] = [];
type Agent = ReturnType<typeof request.agent>;
let owner: Agent; let admin: Agent;
const P = '/api/v1';
const bot = { Authorization: `Bot ${BOT_TOKEN}` };

beforeAll(async () => {
  process.env.BOT_API_TOKEN = BOT_TOKEN;
  process.env.DISCORD_TOKEN = `${Buffer.from('999999999999999997').toString('base64')}.xxxxxx.yyyyyyyyyyyyyyyyyyyyyyyy`;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (!url.startsWith('https://discord.com/')) return realFetch(input, init);
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    if (url.endsWith('/oauth2/applications/@me')) return json(200, { id: '999999999999999997', owner: { id: OWNER }, team: null });
    if (/\/guilds\/\d+\/members\/\d+$/.test(url)) return json(200, { user: { id: OWNER, username: 'x' }, roles: [] });
    if (url.endsWith('/users/@me/channels')) return json(200, { id: '444444444444444441' });
    if (url.endsWith('/channels/444444444444444441/messages')) { dms.push({ url, body: JSON.parse(String(init!.body)) as never }); return json(200, { id: '1' }); }
    return json(404, {});
  });
  ({ app, prisma } = await createTestApp());
  const o = await makeUser(prisma, 'ct_owner', ['System Administrator']);
  await prisma.discordLink.create({ data: { userId: o.id, discordId: OWNER } });
  const a = await makeUser(prisma, 'ct_admin', ['System Administrator']);
  const b = await makeUser(prisma, 'ct_bad', ['System Administrator']);
  await prisma.discordLink.create({ data: { userId: b.id, discordId: BAD } });
  await registerServer(prisma, GUILD, [o.id, a.id, b.id], 'Kontroll-Server');
  await registerServer(prisma, GUILD2, [o.id, a.id], 'Zweiter Kontroll-Server');
  owner = (await login(app, 'ct_owner')).agent;
  admin = (await login(app, 'ct_admin')).agent;
});
afterAll(async () => {
  await prisma.systemSetting.deleteMany({ where: { key: { in: ['owner.premium', 'owner.banner', 'owner.control'] } } });
  await prisma.role.deleteMany({ where: { guildId: { in: [GUILD, GUILD2] } } });
  await prisma.discordServer.deleteMany({ where: { guildId: { in: [GUILD, GUILD2] } } });
  app.get(OwnerPremiumService).reset(); invalidateControl();
  vi.restoreAllMocks(); delete process.env.DISCORD_TOKEN; delete process.env.BOT_API_TOKEN; await app.close();
});
const reset = () => { app.get(OwnerPremiumService).reset(); invalidateControl(); };

describe('Testphase', () => {
  it('aus → abgelehnt; an → einmal je Server, nicht bei laufendem Premium', async () => {
    expect((await admin.post(`${P}/premium/trial`).set('x-guild-id', GUILD)).status).toBe(400);
    expect((await admin.put(`${P}/owner/premium/settings`).send({ trial: { days: 7, tier: 'premium' }, remind: true })).status).toBe(404);
    expect((await owner.put(`${P}/owner/premium/settings`).send({ trial: { days: 7, tier: 'premium_plus' }, remind: true })).status).toBe(200);
    const st = await admin.get(`${P}/premium/status`).set('x-guild-id', GUILD);
    expect(st.body.trial).toMatchObject({ available: true, days: 7, tierLabel: 'Premium+' });
    const t = await admin.post(`${P}/premium/trial`).set('x-guild-id', GUILD);
    expect(t.status).toBe(200);
    expect(t.body).toMatchObject({ tierLabel: 'Premium+', state: { daysLeft: 7 } });
    expect((await admin.post(`${P}/premium/trial`).set('x-guild-id', GUILD)).status).toBe(409);
    // auch nach Entzug nicht noch einmal
    await owner.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD], action: 'revoke', days: null });
    reset();
    expect((await admin.get(`${P}/premium/status`).set('x-guild-id', GUILD)).body.trial).toMatchObject({ available: false, used: true });
    expect((await admin.post(`${P}/premium/trial`).set('x-guild-id', GUILD)).status).toBe(409);
    const ov = await owner.get(`${P}/owner/premium`);
    expect(ov.body.history[1].action).toBe('trial');
    expect(ov.body.trialsUsed).toBe(1);
  });
});

describe('Ablauf-Erinnerungen', () => {
  it('DM an den Owner je Stufe genau einmal; ausschaltbar', async () => {
    await owner.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD2], action: 'grant', tier: 'premium', days: 5, note: 'Partner' });
    dms.length = 0;
    const r = await owner.post(`${P}/owner/premium/remind`);
    expect(r.body.sent).toEqual([GUILD2]);
    expect(dms).toHaveLength(1);
    expect(dms[0]!.body.embeds![0]!.description).toContain('Zweiter Kontroll-Server');
    expect(dms[0]!.body.embeds![0]!.description).toContain('7 Tagen');
    expect((await owner.post(`${P}/owner/premium/remind`)).body.sent).toEqual([]);
    // 1 Tag vorher: neue Stufe
    const svc = app.get(OwnerPremiumService);
    expect(await svc.remindTick(new Date(Date.now() + 4.5 * 86_400_000))).toEqual([GUILD2]);
    expect(await svc.remindTick(new Date(Date.now() + 6 * 86_400_000))).toEqual([GUILD2]); // abgelaufen
    expect(await svc.remindTick(new Date(Date.now() + 7 * 86_400_000))).toEqual([]);
    await owner.put(`${P}/owner/premium/settings`).send({ trial: { days: 0, tier: 'premium' }, remind: false });
    await owner.put(`${P}/owner/premium/servers`).send({ guildIds: [GUILD2], action: 'grant', tier: 'premium', days: 2 });
    expect((await owner.post(`${P}/owner/premium/remind`)).body.sent).toEqual([]);
  });
});

describe('Sperren & Wartung', () => {
  it('nur der Owner; sich selbst sperren geht nicht', async () => {
    expect((await admin.get(`${P}/owner/control`)).status).toBe(404);
    expect((await owner.post(`${P}/owner/control/blocks`).send({ kind: 'user', id: OWNER })).status).toBe(400);
  });

  it('gesperrter Server: API verweigert alles dort; Bot bekommt die Liste', async () => {
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(200);
    const b = await owner.post(`${P}/owner/control/blocks`).send({ kind: 'guild', id: GUILD, reason: 'Missbrauch' });
    expect(b.status).toBe(201);
    expect(b.body.blockedGuilds[0]).toMatchObject({ id: GUILD, name: 'Kontroll-Server', reason: 'Missbrauch' });
    expect((await owner.post(`${P}/owner/control/blocks`).send({ kind: 'guild', id: GUILD })).status).toBe(409);
    reset();
    const denied = await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD);
    expect(denied.status).toBe(403);
    expect(denied.body.details?.reason).toBe('BLOCKED');
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD2)).status).toBe(200);
    const st = await request(app.getHttpServer()).get(`${P}/bot/owner/state`).set(bot);
    expect(st.body).toMatchObject({ ownerId: OWNER, blockedGuilds: [GUILD], blockedUsers: [], maintenance: { on: false } });
    expect((await request(app.getHttpServer()).get(`${P}/bot/owner/state`)).status).toBe(401);
    expect((await owner.delete(`${P}/owner/control/blocks/guild/${GUILD}`)).status).toBe(200);
    reset();
    expect((await admin.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(200);
  });

  it('gesperrter Nutzer: Sitzungen beendet, auch per Bot nichts mehr', async () => {
    const bad = (await login(app, 'ct_bad')).agent;
    expect((await bad.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(200);
    const r = await owner.post(`${P}/owner/control/blocks`).send({ kind: 'user', id: BAD, reason: 'Spam' });
    expect(r.body.blockedUsers[0].account).toMatchObject({ username: 'ct_bad' });
    reset();
    expect((await bad.get(`${P}/cad/units`).set('x-guild-id', GUILD)).status).toBe(401);
    const viaBot = await request(app.getHttpServer()).get(`${P}/cad/units`).set(bot).set('x-discord-user', BAD).set('x-guild-id', GUILD);
    expect(viaBot.status).toBe(403);
    await owner.delete(`${P}/owner/control/blocks/user/${BAD}`);
    expect((await owner.delete(`${P}/owner/control/blocks/user/${BAD}`)).status).toBe(404);
  });

  it('Wartungsmodus an/aus', async () => {
    const m = await owner.put(`${P}/owner/control/maintenance`).send({ on: true, message: 'Update läuft' });
    expect(m.body).toMatchObject({ on: true, message: 'Update läuft' });
    expect(m.body.since).toBeTruthy();
    reset();
    expect((await request(app.getHttpServer()).get(`${P}/bot/owner/state`).set(bot)).body.maintenance).toEqual({ on: true, message: 'Update läuft' });
    await owner.put(`${P}/owner/control/maintenance`).send({ on: false, message: '' });
    reset();
    expect((await request(app.getHttpServer()).get(`${P}/bot/owner/state`).set(bot)).body.maintenance.on).toBe(false);
  });
});
