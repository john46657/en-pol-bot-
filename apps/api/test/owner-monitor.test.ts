import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, login, makeUser } from './helpers';
import type { PrismaService } from '../src/prisma/prisma.service';

const OWNER = '123123123123123123';
const OTHER = '321321321321321321';
const GUILD = '777777777777777777';
const CH = '888888888888888881';
const SECRET_CH = '888888888888888882';
let app: INestApplication; let prisma: PrismaService;
const realFetch = globalThis.fetch;
const discordCalls: string[] = [];
const posted: { url: string; body: Record<string, unknown> }[] = [];
const BOT_TOKEN = 'owner-test-bot-token-0123456789abcdef';
const bot = { Authorization: `Bot ${BOT_TOKEN}` };

beforeAll(async () => {
  process.env.BOT_API_TOKEN = BOT_TOKEN;
  process.env.DISCORD_TOKEN = `${Buffer.from('999999999999999999').toString('base64')}.xxxxxx.yyyyyyyyyyyyyyyyyyyyyyyy`;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (!url.startsWith('https://discord.com/')) return realFetch(input, init);
    discordCalls.push(url);
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    if (url.endsWith('/oauth2/applications/@me')) return json(200, { id: '999999999999999999', owner: { id: OWNER }, team: null });
    if (init?.method === 'POST' && url.endsWith(`/channels/${CH}/messages`)) {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      posted.push({ url, body });
      return json(200, { id: '900000000000000009', channel_id: CH, type: 19, content: body.content, timestamp: '2026-11-30T10:05:00Z', edited_timestamp: null, pinned: false, author: { id: '999999999999999999', username: 'EN Bot', bot: true }, attachments: [], embeds: [] });
    }
    if (init?.method === 'POST' && url.endsWith(`/channels/${SECRET_CH}/messages`)) return json(403, { message: 'Missing Permissions' });
    if (url.endsWith(`/guilds/${GUILD}?with_counts=true`)) return json(200, { id: GUILD, approximate_member_count: 120, approximate_presence_count: 33, owner_id: OWNER, premium_tier: 1 });
    if (url.includes(`/channels/${CH}/messages`)) return json(200, [
      { id: '900000000000000002', channel_id: CH, type: 0, content: 'zweite', timestamp: '2026-11-30T10:01:00Z', edited_timestamp: null, pinned: false, author: { id: OTHER, username: 'max', global_name: 'Max' }, attachments: [], embeds: [] },
      { id: '900000000000000001', channel_id: CH, type: 0, content: 'erste', timestamp: '2026-11-30T10:00:00Z', edited_timestamp: null, pinned: false, author: { id: OTHER, username: 'max', global_name: 'Max' }, attachments: [], embeds: [] },
    ]);
    if (url.includes(`/channels/${SECRET_CH}/messages`)) return json(403, { message: 'Missing Access' });
    return json(404, {});
  });
  ({ app, prisma } = await createTestApp());
  await prisma.systemSetting.upsert({ where: { key: 'discord.guilds' }, update: { value: [] }, create: { key: 'discord.guilds', value: [] } });
  await prisma.systemSetting.update({ where: { key: 'discord.guilds' }, data: { value: [{ id: GUILD, name: 'Testserver', icon: null, roles: [], channels: [
    { id: '888888888888888880', name: 'Allgemein', type: 'category', parentId: null, position: 0 },
    { id: CH, name: 'chat', type: 'text', parentId: '888888888888888880', position: 1 },
    { id: SECRET_CH, name: 'geheim', type: 'text', parentId: null, position: 2 },
  ] }] } });
  const owner = await makeUser(prisma, 'om_owner', ['System Administrator']);
  await prisma.discordLink.create({ data: { userId: owner.id, discordId: OWNER } });
  const admin = await makeUser(prisma, 'om_admin', ['System Administrator']); // Systemadmin, aber NICHT der Bot-Owner
  await prisma.discordLink.create({ data: { userId: admin.id, discordId: OTHER } });
  await makeUser(prisma, 'om_nolink', ['System Administrator']);
});
afterAll(async () => { vi.restoreAllMocks(); delete process.env.DISCORD_TOKEN; delete process.env.BOT_API_TOKEN; await app.close(); });

describe('Owner-Seite: nur der Bot-Owner', () => {
  it('der Bot-Owner sieht Kanäle und Nachrichten (chronologisch)', async () => {
    const { agent } = await login(app, 'om_owner');
    expect((await agent.get('/api/v1/owner/me')).body).toEqual({ owner: true });
    const ch = await agent.get('/api/v1/owner/channels');
    expect(ch.status).toBe(200);
    expect(ch.body.guilds[0].channels.map((c: { name: string }) => c.name)).toEqual(['chat', 'geheim']);
    expect(ch.body.guilds[0].channels[0].parentName).toBe('Allgemein');
    const m = await agent.get(`/api/v1/owner/channels/${CH}/messages`);
    expect(m.status).toBe(200);
    expect(m.body.messages.map((x: { content: string }) => x.content)).toEqual(['erste', 'zweite']);
    expect(m.body.messages[0].author.name).toBe('Max');
    // bewusst kein Audit-Eintrag (das Audit-Log sehen auch andere Admins)
    expect(await prisma.auditLog.count({ where: { action: { startsWith: 'owner.' } } })).toBe(0);
  });

  it('fehlende Bot-Rechte → verständlicher Fehler; fremde Kanal-IDs werden nicht abgefragt', async () => {
    const { agent } = await login(app, 'om_owner');
    const denied = await agent.get(`/api/v1/owner/channels/${SECRET_CH}/messages`);
    expect(denied.status).toBe(403);
    expect(denied.body.message).toContain('geheim');
    discordCalls.length = 0;
    expect((await agent.get('/api/v1/owner/channels/111111111111111111/messages')).status).toBe(404);
    expect(discordCalls.some((u) => u.includes('/channels/111111111111111111'))).toBe(false);
  });

  it('als Bot schreiben: Text, Antwort, @everyone nur ausdrücklich; fehlende Rechte verständlich', async () => {
    const { agent } = await login(app, 'om_owner');
    const r = await agent.post(`/api/v1/owner/channels/${CH}/messages`).send({ content: 'Hallo @everyone', replyTo: '900000000000000001' });
    expect(r.status).toBe(201);
    expect(r.body.content).toBe('Hallo @everyone');
    expect(posted.at(-1)!.body).toMatchObject({ content: 'Hallo @everyone', allowed_mentions: { parse: ['users', 'roles'] }, message_reference: { message_id: '900000000000000001' } });
    await agent.post(`/api/v1/owner/channels/${CH}/messages`).send({ content: '@everyone Einsatz', allowEveryone: true }).expect(201);
    expect(posted.at(-1)!.body.allowed_mentions).toMatchObject({ parse: ['users', 'roles', 'everyone'] });
    expect((await agent.post(`/api/v1/owner/channels/${CH}/messages`).send({ content: '   ' })).status).toBe(400);
    expect((await agent.post(`/api/v1/owner/channels/${CH}/messages`).send({ content: 'x'.repeat(2001) })).status).toBe(400);
    const denied = await agent.post(`/api/v1/owner/channels/${SECRET_CH}/messages`).send({ content: 'hi' });
    expect(denied.status).toBe(403);
    expect(denied.body.message).toContain('geheim');
  });

  it('Live-Feed: Bot meldet, Owner liest neueste zuerst und ab einer Laufnummer', async () => {
    const m = (id: string, content: string) => ({ id, guildId: GUILD, guildName: 'Testserver', channelId: CH, channelName: 'chat', authorId: OTHER, authorName: 'Max', authorAvatar: null, bot: false, content, attachments: 0, embeds: 0, createdAt: '2026-11-30T10:00:00.000Z' });
    const srv = request(app.getHttpServer());
    await srv.put('/api/v1/bot/owner/feed').send({ messages: [m('900000000000000101', 'eins')] }).expect(401);
    await srv.put('/api/v1/bot/owner/feed').set(bot).send({ messages: [m('900000000000000101', 'eins'), m('900000000000000102', 'zwei')] }).expect(204);
    const { agent } = await login(app, 'om_owner');
    const all = await agent.get('/api/v1/owner/feed').expect(200);
    expect(all.body.messages.map((x: { content: string }) => x.content)).toEqual(['zwei', 'eins']);
    await srv.put('/api/v1/bot/owner/feed').set(bot).send({ messages: [m('900000000000000103', 'drei')] }).expect(204);
    const newer = await agent.get('/api/v1/owner/feed').query({ after: all.body.lastSeq }).expect(200);
    expect(newer.body.messages.map((x: { content: string }) => x.content)).toEqual(['drei']);
  });

  it('Server-Übersicht und Bot: Status, Status-Text und Neustart gehen als Auftrag an den Bot', async () => {
    const srv = request(app.getHttpServer());
    const { agent } = await login(app, 'om_owner');
    expect((await agent.get('/api/v1/owner/bot')).body).toEqual({ online: false, reportedAt: null, report: null });
    await srv.put('/api/v1/bot/owner/status').set(bot).send({ ready: true, tag: 'EN Bot#0001', id: '999999999999999999', avatar: null, wsPing: 42, uptimeSec: 120, guilds: 1, intents: { content: true, members: true, presences: false }, presence: { status: 'online', activity: 'spielt', text: 'Emden RP', url: null }, memoryMb: 90, node: 'v22.0.0', standalone: false }).expect(204);
    const st = await agent.get('/api/v1/owner/bot').expect(200);
    expect(st.body).toMatchObject({ online: true, report: { tag: 'EN Bot#0001', wsPing: 42 } });

    const s = await agent.get('/api/v1/owner/servers').expect(200);
    expect(s.body.invite).toContain('client_id=999999999999999999');
    expect(s.body.servers[0]).toMatchObject({ id: GUILD, name: 'Testserver', members: 120, online: 33, textChannels: 2, reachable: true });

    await agent.put('/api/v1/owner/bot/presence').send({ status: 'dnd', activity: 'schaut', text: 'Leitstelle', url: null }).expect(202);
    expect((await agent.put('/api/v1/owner/bot/presence').send({ status: 'online', activity: 'streamt', text: 'Live', url: null })).status).toBe(400);
    await agent.post('/api/v1/owner/bot/restart').expect(202);
    const jobs = await prisma.discordOutbox.findMany({ where: { type: { startsWith: 'bot.owner.' } }, orderBy: { createdAt: 'asc' } });
    expect(jobs.map((j) => j.type)).toEqual(['bot.owner.presence', 'bot.owner.restart']);
    expect(jobs[0]!.payload).toEqual({ status: 'dnd', activity: 'schaut', text: 'Leitstelle', url: null });
    // der Bot holt die Aufträge ab
    const out = await srv.get('/api/v1/bot/outbox').set(bot).expect(200);
    expect(out.body.map((j: { type: string }) => j.type)).toEqual(expect.arrayContaining(['bot.owner.presence', 'bot.owner.restart']));
  });

  it('andere Systemadministratoren und Konten ohne Discord-Verknüpfung kommen nirgends rein', async () => {
    for (const u of ['om_admin', 'om_nolink']) {
      const { agent } = await login(app, u);
      expect((await agent.get('/api/v1/owner/me')).body).toEqual({ owner: false });
      for (const path of ['/channels', `/channels/${CH}/messages`, '/feed', '/servers', '/bot']) expect((await agent.get(`/api/v1/owner${path}`)).status, path).toBe(404);
      expect((await agent.post(`/api/v1/owner/channels/${CH}/messages`).send({ content: 'hi' })).status).toBe(404);
      expect((await agent.put('/api/v1/owner/bot/presence').send({ status: 'online', activity: 'keine', text: null, url: null })).status).toBe(404);
      expect((await agent.post('/api/v1/owner/bot/restart')).status).toBe(404);
    }
    expect(posted.filter((p) => p.body.content === 'hi')).toHaveLength(0);
    expect(await prisma.discordOutbox.count({ where: { type: 'bot.owner.restart' } })).toBe(1);
  });
});
