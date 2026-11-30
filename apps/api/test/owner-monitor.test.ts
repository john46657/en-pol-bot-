import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { INestApplication } from '@nestjs/common';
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

beforeAll(async () => {
  process.env.DISCORD_TOKEN = `${Buffer.from('999999999999999999').toString('base64')}.xxxxxx.yyyyyyyyyyyyyyyyyyyyyyyy`;
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = String(input);
    if (!url.startsWith('https://discord.com/')) return realFetch(input, init);
    discordCalls.push(url);
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    if (url.endsWith('/oauth2/applications/@me')) return json(200, { id: '999999999999999999', owner: { id: OWNER }, team: null });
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
afterAll(async () => { vi.restoreAllMocks(); delete process.env.DISCORD_TOKEN; await app.close(); });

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

  it('andere Systemadministratoren und Konten ohne Discord-Verknüpfung kommen nicht rein', async () => {
    for (const u of ['om_admin', 'om_nolink']) {
      const { agent } = await login(app, u);
      expect((await agent.get('/api/v1/owner/me')).body).toEqual({ owner: false });
      expect((await agent.get('/api/v1/owner/channels')).status).toBe(404);
      expect((await agent.get(`/api/v1/owner/channels/${CH}/messages`)).status).toBe(404);
    }
  });
});
