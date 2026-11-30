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
const calls: { method: string; url: string; body: unknown; reason?: string }[] = [];
const ROLE = '888888888888888899';
const GUILD_OWNER = '222222222222222222';
const NEW_CH = '888888888888888877';
const FOREIGN_CH = '888888888888888866';
const snow = (msAgo: number) => String((BigInt(Date.now() - msAgo - 1420070400000) << 22n));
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
    // Nachrichten verwalten + Moderation: Aufruf merken, Erfolg melden (außer bekannten Fehlerfällen)
    const method = init?.method ?? 'GET';
    if (method !== 'GET' || /\/(members|bans)/.test(url)) calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) as unknown : undefined, reason: (init?.headers as Record<string, string> | undefined)?.['x-audit-log-reason'] });
    if (url.endsWith(`/guilds/${GUILD}/channels`) && method === 'GET') return json(200, [{ id: '888888888888888880', name: 'Allgemein', type: 4, parent_id: null, position: 0 }, { id: CH, name: 'chat', type: 0, parent_id: '888888888888888880', position: 1, topic: 'Plaudern', rate_limit_per_user: 10 }]);
    if (url.endsWith(`/guilds/${GUILD}/roles`) && method === 'GET') return json(200, [{ id: GUILD, name: '@everyone', color: 0, position: 0, hoist: false, mentionable: false, managed: false }, { id: ROLE, name: 'Polizei', color: 255, position: 2, hoist: true, mentionable: false, managed: false }]);
    if (url.endsWith(`/guilds/${GUILD}/channels`) && method === 'POST') { calls.push({ method, url, body: JSON.parse(String(init!.body)) }); return json(201, { id: '888888888888888870', name: 'neu' }); }
    if (url.endsWith(`/guilds/${GUILD}/roles`) && method === 'POST') { calls.push({ method, url, body: JSON.parse(String(init!.body)) }); return json(200, { id: '888888888888888871', name: 'Neue Rolle' }); }
    if (/\/channels\/\d+$/.test(url) && method === 'GET') { const id = url.split('/').pop()!; return id === NEW_CH ? json(200, { id, name: 'frisch', type: 0, guild_id: GUILD }) : id === CH ? json(200, { id, name: 'chat', type: 0, guild_id: GUILD }) : id === FOREIGN_CH ? json(200, { id, name: 'fremd', type: 0, guild_id: '123123123123123999' }) : json(404, {}); }
    if (url.includes(`/channels/${NEW_CH}/messages`) && method === 'POST') { posted.push({ url, body: JSON.parse(String(init!.body)) as Record<string, unknown> }); return json(200, { id: '1' }); }
    if (url.includes('/members/search')) return json(200, [{ user: { id: OTHER, username: 'max', global_name: 'Max' }, nick: 'Maxi', roles: [ROLE], joined_at: '2026-01-01T00:00:00Z' }]);
    if (url.endsWith(`/guilds/${GUILD}/members/${OTHER}`) && method === 'GET') return json(200, { user: { id: OTHER, username: 'max' }, roles: [ROLE], joined_at: '2026-01-01T00:00:00Z', communication_disabled_until: null });
    if (url.endsWith(`/guilds/${GUILD}/bans?limit=200`)) return json(200, [{ user: { id: '555555555555555555', username: 'troll' }, reason: 'Spam' }]);
    if (url.endsWith('/users/@me/channels')) return json(200, { id: '444444444444444444' });
    if (url.endsWith('/channels/444444444444444444/messages')) return json(200, { id: '1' });
    if (url.endsWith(`/guilds/${GUILD}?with_counts=true`) === false && url.endsWith(`/guilds/${GUILD}`) && method === 'GET') return json(200, { id: GUILD, owner_id: GUILD_OWNER });
    if (method !== 'GET') return new Response(null, { status: 204 });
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
  await prisma.systemSetting.update({ where: { key: 'discord.guilds' }, data: { value: [{ id: GUILD, name: 'Testserver', icon: null, roles: [{ id: ROLE, name: 'Polizei', color: 255, position: 2 }], channels: [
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
    expect((await agent.get(`/api/v1/owner/channels/${FOREIGN_CH}/messages`)).status).toBe(404); // Kanal eines fremden Servers
    // höchstens nachgeschlagen, zu welchem Server ein Kanal gehört – Nachrichten fremder Kanäle werden nie gelesen
    expect(discordCalls.some((u) => /\/channels\/(111111111111111111|888888888888888866)\/messages/.test(u))).toBe(false);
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

  it('Nachrichten verwalten: löschen, anpinnen, reagieren, bearbeiten – nur in bekannten Kanälen', async () => {
    const { agent } = await login(app, 'om_owner');
    const M = '900000000000000001';
    calls.length = 0;
    await agent.delete(`/api/v1/owner/channels/${CH}/messages/${M}`).expect(204);
    await agent.put(`/api/v1/owner/channels/${CH}/messages/${M}/pin`).send({ pinned: true }).expect(204);
    await agent.put(`/api/v1/owner/channels/${CH}/messages/${M}/reactions`).send({ emoji: '👍', add: true }).expect(204);
    await agent.patch(`/api/v1/owner/channels/${CH}/messages/${M}`).send({ content: 'neu' }).expect(204);
    expect(calls.map((c) => `${c.method} ${c.url.replace('https://discord.com/api/v10', '')}`)).toEqual([
      `DELETE /channels/${CH}/messages/${M}`, `PUT /channels/${CH}/pins/${M}`, `PUT /channels/${CH}/messages/${M}/reactions/${encodeURIComponent('👍')}/@me`, `PATCH /channels/${CH}/messages/${M}`,
    ]);
    expect((await agent.put(`/api/v1/owner/channels/${CH}/messages/${M}/reactions`).send({ emoji: '../../x', add: true })).status).toBe(400);
    expect((await agent.delete(`/api/v1/owner/channels/111111111111111111/messages/${M}`)).status).toBe(404);
  });

  it('Moderation: Mitglieder, Rollen, Timeout, Kick, Ban mit Grund, Bans, DM; Schutz für Server-Besitzer, Bot und dich selbst', async () => {
    const { agent } = await login(app, 'om_owner');
    const base = `/api/v1/owner/guilds/${GUILD}`;
    const found = await agent.get(`${base}/members`).query({ q: 'max' }).expect(200);
    expect(found.body.members[0]).toMatchObject({ id: OTHER, name: 'Maxi', roles: [{ id: ROLE, name: 'Polizei' }] });
    expect(found.body.roles).toEqual([{ id: ROLE, name: 'Polizei', color: 255 }]);
    await agent.get(`${base}/members/${OTHER}`).expect(200);
    calls.length = 0;
    await agent.put(`${base}/members/${OTHER}/roles/${ROLE}`).expect(204);
    await agent.delete(`${base}/members/${OTHER}/roles/${ROLE}`).expect(204);
    expect((await agent.put(`${base}/members/${OTHER}/roles/123456789012345678`)).status).toBe(404); // fremde Rolle
    const t = await agent.post(`${base}/members/${OTHER}/timeout`).send({ minutes: 60, reason: 'Spam' }).expect(201);
    expect(Date.parse(t.body.until)).toBeGreaterThan(Date.now() + 59 * 60_000);
    await agent.post(`${base}/members/${OTHER}/kick`).send({ reason: 'Regelverstoß' }).expect(204);
    await agent.post(`${base}/members/${OTHER}/ban`).send({ reason: 'Raid', deleteHours: 24 }).expect(204);
    const ban = calls.find((c) => c.method === 'PUT' && c.url.includes('/bans/'))!;
    expect(ban.body).toEqual({ delete_message_seconds: 86_400 });
    expect(decodeURIComponent(ban.reason!)).toBe('Raid');
    expect((await agent.get(`${base}/bans`).expect(200)).body).toEqual([expect.objectContaining({ id: '555555555555555555', reason: 'Spam' })]);
    await agent.delete(`${base}/bans/555555555555555555`).expect(204);
    await agent.post(`/api/v1/owner/users/${OTHER}/dm`).send({ content: 'Hallo' }).expect(204);
    // Schutz: Server-Besitzer, du selbst, der Bot
    for (const target of [GUILD_OWNER, OWNER, '999999999999999999']) {
      calls.length = 0;
      expect((await agent.post(`${base}/members/${target}/ban`).send({})).status, target).toBe(400);
      expect(calls.some((c) => c.method === 'PUT')).toBe(false);
    }
  });

  it('Server verlassen nur mit genau eingetipptem Namen; Statistik aus dem Feed; Konsole mit geschwärzten Geheimnissen', async () => {
    const { agent } = await login(app, 'om_owner');
    calls.length = 0;
    expect((await agent.delete(`/api/v1/owner/guilds/${GUILD}`).send({ confirmName: 'falsch' })).status).toBe(400);
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false);
    await agent.delete(`/api/v1/owner/guilds/${GUILD}`).send({ confirmName: 'Testserver' }).expect(204);
    expect(calls.at(-1)!.url).toMatch(new RegExp(`/users/@me/guilds/${GUILD}$`));

    const stats = await agent.get('/api/v1/owner/stats').expect(200);
    expect(stats.body.hours).toHaveLength(24);
    expect(stats.body.topChannels[0]).toMatchObject({ id: CH, guildId: GUILD, name: 'chat' });
    expect(stats.body.topUsers[0]).toMatchObject({ id: OTHER, name: 'Max' });

    const srv = request(app.getHttpServer());
    await srv.put('/api/v1/bot/owner/logs').set(bot).send({ lines: [
      { at: new Date().toISOString(), level: 'info', text: 'bot ready' },
      { at: new Date().toISOString(), level: 'error', text: `login failed with ${process.env.DISCORD_TOKEN}` },
    ] }).expect(204);
    const logs = await agent.get('/api/v1/owner/logs').query({ source: 'bot' }).expect(200);
    expect(logs.body.lines.map((l: { text: string }) => l.text)).toEqual(['bot ready', 'login failed with [geschwärzt]']);
    expect((await agent.get('/api/v1/owner/logs').query({ source: 'bot', level: 'error' })).body.lines).toHaveLength(1);
  });

  it('Struktur: Kanäle und Rollen lesen, anlegen, ändern, löschen; @everyone und fremde Kanäle gesperrt', async () => {
    const { agent } = await login(app, 'om_owner');
    const base = `/api/v1/owner/guilds/${GUILD}`;
    const st = await agent.get(`${base}/structure`).expect(200);
    expect(st.body.channels).toEqual([expect.objectContaining({ name: 'Allgemein', kind: 'category' }), expect.objectContaining({ id: CH, kind: 'text', topic: 'Plaudern', slowmode: 10 })]);
    expect(st.body.roles.map((r: { name: string }) => r.name)).toEqual(['Polizei']); // ohne @everyone
    calls.length = 0;
    await agent.post(`${base}/channels`).send({ name: 'neu', kind: 'text', parentId: '888888888888888880', topic: 'T', slowmode: 30 }).expect(201);
    expect(calls[0]!.body).toEqual({ name: 'neu', type: 0, parent_id: '888888888888888880', topic: 'T', rate_limit_per_user: 30 });
    await agent.patch(`${base}/channels/${CH}`).send({ name: 'chat-2', slowmode: 0 }).expect(204);
    expect(calls.find((c) => c.method === 'PATCH')!.body).toEqual({ name: 'chat-2', rate_limit_per_user: 0 });
    expect((await agent.delete(`${base}/channels/${FOREIGN_CH}`)).status).toBe(404); // Kanal eines anderen Servers
    await agent.delete(`${base}/channels/${CH}`).expect(204);
    await agent.post(`${base}/roles`).send({ name: 'Neue Rolle', color: 0xff0000, hoist: true }).expect(201);
    expect(calls.find((c) => c.method === 'POST' && c.url.endsWith('/roles'))!.body).toEqual({ name: 'Neue Rolle', color: 0xff0000, hoist: true, mentionable: false, permissions: '0' });
    await agent.patch(`${base}/roles/${ROLE}`).send({ color: 0x00ff00 }).expect(204);
    expect((await agent.delete(`${base}/roles/${GUILD}`)).status).toBe(400); // @everyone
    await agent.delete(`${base}/roles/${ROLE}`).expect(204);
  });

  it('Senden: Embed in mehrere Kanäle, Ergebnis je Kanal; neu angelegte Kanäle werden bei Discord geprüft', async () => {
    const { agent } = await login(app, 'om_owner');
    posted.length = 0;
    const r = await agent.post('/api/v1/owner/broadcast').send({ channelIds: [CH, SECRET_CH, NEW_CH, FOREIGN_CH], content: 'Achtung', embed: { title: 'Wartung', description: 'Heute 20 Uhr', color: 0xff0000, image: 'https://example.com/a.png', timestamp: true } }).expect(201);
    expect(r.body).toMatchObject({ sent: 2, failed: 2 });
    expect(r.body.results.map((x: { name: string; ok: boolean }) => `${x.name}:${x.ok}`)).toEqual(['chat:true', 'geheim:false', 'frisch:true', `${FOREIGN_CH}:false`]);
    const body = posted.find((p) => p.url.includes(CH))!.body as { content: string; embeds: { title: string; color: number; image: { url: string }; timestamp: string }[] };
    expect(body.content).toBe('Achtung');
    expect(body.embeds[0]).toMatchObject({ title: 'Wartung', color: 0xff0000, image: { url: 'https://example.com/a.png' } });
    expect(body.embeds[0]!.timestamp).toBeTruthy();
    expect((await agent.post('/api/v1/owner/broadcast').send({ channelIds: [CH] })).status).toBe(400); // leer
    expect((await agent.post('/api/v1/owner/broadcast').send({ channelIds: [CH], embed: { title: 'x', image: 'http://unsicher.de/a.png' } })).status).toBe(400);
  });

  it('Verlauf durchsuchen und Treffer löschen: jüngere gesammelt, ältere einzeln', async () => {
    const { agent } = await login(app, 'om_owner');
    const s1 = await agent.get(`/api/v1/owner/channels/${CH}/search`).query({ text: 'ZWEI' }).expect(200);
    expect(s1.body).toMatchObject({ scanned: 2 });
    expect(s1.body.matches.map((m: { content: string }) => m.content)).toEqual(['zweite']);
    expect((await agent.get(`/api/v1/owner/channels/${CH}/search`).query({ author: 'max' })).body.matches).toHaveLength(2);
    calls.length = 0;
    const fresh = [snow(60_000), snow(120_000)], old = snow(20 * 86_400_000);
    const p = await agent.post(`/api/v1/owner/channels/${CH}/purge`).send({ ids: [...fresh, old] }).expect(201);
    expect(p.body).toEqual({ deleted: 3, skipped: 0, errors: [] });
    const bulk = calls.find((c) => c.url.endsWith('/bulk-delete'))!;
    expect(bulk.body).toEqual({ messages: fresh });
    expect(calls.filter((c) => c.method === 'DELETE').map((c) => c.url.split('/').pop())).toEqual([old]);
  });

  it('Alarme: Stichwörter (ganzes Wort, Wortanfang mit *), Erwähnung, eigene/Bot-Nachrichten ignoriert, DM an den Owner', async () => {
    const { agent } = await login(app, 'om_owner');
    expect((await agent.get('/api/v1/owner/alerts/settings')).body).toEqual({ keywords: [], mentions: true, dm: true, ignoreBots: true });
    await agent.put('/api/v1/owner/alerts/settings').send({ keywords: ['Hack', 'Raid*', ' Hack '], mentions: true, dm: true, ignoreBots: true }).expect(200);
    expect((await agent.get('/api/v1/owner/alerts/settings')).body.keywords).toEqual(['Hack', 'Raid*']);
    const m = (id: string, content: string, o: Record<string, unknown> = {}) => ({ id, guildId: GUILD, guildName: 'Testserver', channelId: CH, channelName: 'chat', authorId: OTHER, authorName: 'Max', authorAvatar: null, bot: false, content, attachments: 0, embeds: 0, createdAt: new Date().toISOString(), ...o });
    posted.length = 0;
    await request(app.getHttpServer()).put('/api/v1/bot/owner/feed').set(bot).send({ messages: [
      m('900000000000000201', 'Das ist ein HACK!'), m('900000000000000202', 'Shacking ist kein Treffer'), m('900000000000000203', 'Die Raids heute'),
      m('900000000000000204', `Hey <@${OWNER}> schau mal`), m('900000000000000205', 'Hack vom Bot', { bot: true }), m('900000000000000206', 'mein eigener Hack', { authorId: OWNER }),
    ] }).expect(204);
    const list = await agent.get('/api/v1/owner/alerts').expect(200);
    expect(list.body.alerts.map((a: { reason: string; message: { id: string } }) => `${a.message.id.slice(-3)} ${a.reason}`)).toEqual(['204 Erwähnung von dir', '203 Stichwort „Raid*“', '201 Stichwort „Hack“']);
    await new Promise((r) => setTimeout(r, 50));
    expect(calls.filter((c) => c.url.endsWith('/users/@me/channels')).map((c) => c.body)).toContainEqual({ recipient_id: OWNER });
    expect((await agent.get('/api/v1/owner/alerts').query({ after: list.body.lastSeq })).body.alerts).toHaveLength(0);
    await agent.delete('/api/v1/owner/alerts').expect(204);
    expect((await agent.get('/api/v1/owner/alerts')).body.alerts).toHaveLength(0);
    expect((await agent.put('/api/v1/owner/alerts/settings').send({ keywords: ['a'], mentions: true, dm: false, ignoreBots: true })).status).toBe(400);
  });

  it('andere Systemadministratoren und Konten ohne Discord-Verknüpfung kommen nirgends rein', async () => {
    for (const u of ['om_admin', 'om_nolink']) {
      const { agent } = await login(app, u);
      expect((await agent.get('/api/v1/owner/me')).body).toEqual({ owner: false });
      for (const path of ['/channels', `/channels/${CH}/messages`, '/feed', '/servers', '/bot', '/stats', '/logs', `/guilds/${GUILD}/members`, `/guilds/${GUILD}/bans`, `/guilds/${GUILD}/structure`, `/channels/${CH}/search`, '/alerts', '/alerts/settings']) expect((await agent.get(`/api/v1/owner${path}`)).status, path).toBe(404);
      calls.length = 0;
      expect((await agent.post(`/api/v1/owner/guilds/${GUILD}/members/${OTHER}/ban`).send({})).status).toBe(404);
      expect((await agent.delete(`/api/v1/owner/channels/${CH}/messages/900000000000000001`)).status).toBe(404);
      expect((await agent.delete(`/api/v1/owner/guilds/${GUILD}`).send({ confirmName: 'Testserver' })).status).toBe(404);
      expect((await agent.post('/api/v1/owner/broadcast').send({ channelIds: [CH], content: 'x' })).status).toBe(404);
      expect((await agent.post(`/api/v1/owner/channels/${CH}/purge`).send({ ids: [snow(1000)] })).status).toBe(404);
      expect((await agent.post(`/api/v1/owner/guilds/${GUILD}/channels`).send({ name: 'x', kind: 'text' })).status).toBe(404);
      expect((await agent.put('/api/v1/owner/alerts/settings').send({ keywords: [], mentions: false, dm: false, ignoreBots: true })).status).toBe(404);
      expect(calls.filter((c) => c.method !== 'GET')).toHaveLength(0);
      expect((await agent.post(`/api/v1/owner/channels/${CH}/messages`).send({ content: 'hi' })).status).toBe(404);
      expect((await agent.put('/api/v1/owner/bot/presence').send({ status: 'online', activity: 'keine', text: null, url: null })).status).toBe(404);
      expect((await agent.post('/api/v1/owner/bot/restart')).status).toBe(404);
    }
    expect(posted.filter((p) => p.body.content === 'hi')).toHaveLength(0);
    expect(await prisma.discordOutbox.count({ where: { type: 'bot.owner.restart' } })).toBe(1);
  });
});
