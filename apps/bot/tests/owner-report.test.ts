import { describe, expect, it } from 'vitest';
import { feedReport, logLines, startOwnerReporter, type FeedSource } from '../src/owner-report';
import { redact, registerSecrets } from '../src/safety';
import type { Api } from '../src/api';

const msg = (o: Partial<FeedSource> = {}): FeedSource => ({
  id: '900000000000000001', content: 'Hallo zusammen', createdAt: new Date('2026-11-30T10:00:00Z'),
  guild: { id: '700000000000000001', name: 'Emden RP' }, channel: { id: '800000000000000001', name: 'chat' },
  author: { id: '600000000000000001', username: 'max', bot: false, displayAvatarURL: () => 'https://cdn.discordapp.com/avatars/1/a.png' },
  member: { displayName: 'Max M.' }, attachments: { size: 2 }, embeds: [{}], ...o,
});
const fakeApi = (fail = false) => {
  const calls: { method: string; path: string; body: unknown }[] = [];
  const api: Api = { asUser: async () => { throw new Error('no'); }, service: async <T,>(method: string, path: string, body?: unknown) => { calls.push({ method, path, body }); if (fail) throw new Error('down'); return undefined as T; } };
  return { api, calls };
};
const status = () => ({ ready: true, tag: 'Bot#0001', id: '1', avatar: null, wsPing: 40, uptimeSec: 10, guilds: 1, intents: { content: true, members: true, presences: false }, presence: null, memoryMb: 80, node: 'v22', standalone: false });

describe('owner area: live feed + bot status', () => {
  it('maps a server message (nickname, channel, attachment/embed counts); DMs are ignored', () => {
    expect(feedReport(msg())).toEqual({
      id: '900000000000000001', guildId: '700000000000000001', guildName: 'Emden RP', channelId: '800000000000000001', channelName: 'chat',
      authorId: '600000000000000001', authorName: 'Max M.', authorAvatar: 'https://cdn.discordapp.com/avatars/1/a.png', bot: false,
      content: 'Hallo zusammen', attachments: 2, embeds: 1, createdAt: '2026-11-30T10:00:00.000Z',
    });
    expect(feedReport(msg({ guild: null }))).toBeNull();
    expect(feedReport(msg({ content: 'x'.repeat(5000) }))!.content).toHaveLength(2000);
  });

  it('sends messages in batches and keeps them when the API is down', async () => {
    const ok = fakeApi();
    const r = startOwnerReporter(ok.api, status, () => undefined, { flushMs: 1e9, statusMs: 1e9 });
    r.push(msg()); r.push(msg({ id: '900000000000000002', guild: null })); r.push(msg({ id: '900000000000000003' }));
    await r.flush();
    const feed = ok.calls.filter((c) => c.path === '/bot/owner/feed');
    expect(feed).toHaveLength(1);
    expect((feed[0]!.body as { messages: { id: string }[] }).messages.map((m) => m.id)).toEqual(['900000000000000001', '900000000000000003']);
    await r.flush(); // nichts mehr offen
    expect(ok.calls.filter((c) => c.path === '/bot/owner/feed')).toHaveLength(1);
    r.sendStatus();
    expect(ok.calls.find((c) => c.path === '/bot/owner/status')?.body).toMatchObject({ ready: true, tag: 'Bot#0001' });
    r.stop();

    const down = fakeApi(true);
    const logs: string[] = [];
    const r2 = startOwnerReporter(down.api, status, (m) => logs.push(m), { flushMs: 1e9, statusMs: 1e9 });
    r2.push(msg());
    await r2.flush(); await r2.flush();
    expect(down.calls.filter((c) => c.path === '/bot/owner/feed')).toHaveLength(2); // erneut versucht
    expect(logs).toHaveLength(1); // nur einmal gewarnt
    r2.stop();
  });
});

describe('owner console: bot log lines', () => {
  it('splits lines, strips colors, guesses the level and redacts secrets', () => {
    registerSecrets(['super-geheimes-bot-api-token']);
    const l = logLines('\u001b[32mready\u001b[0m\nDiscord login failed: token super-geheimes-bot-api-token\n\nWarning: slow\n', false, redact, '2026-11-30T10:00:00.000Z');
    expect(l).toEqual([
      { at: '2026-11-30T10:00:00.000Z', level: 'info', text: 'ready' },
      { at: '2026-11-30T10:00:00.000Z', level: 'error', text: 'Discord login failed: token [geschwärzt]' },
      { at: '2026-11-30T10:00:00.000Z', level: 'warn', text: 'Warning: slow' },
    ]);
    expect(logLines('irgendwas', true, redact)[0]!.level).toBe('warn'); // stderr ohne Hinweis = Warnung
  });

  it('sends collected log lines with the next flush', async () => {
    const ok = fakeApi();
    const r = startOwnerReporter(ok.api, status, () => undefined, { flushMs: 1e9, statusMs: 1e9 });
    r.log([{ at: '2026-11-30T10:00:00.000Z', level: 'info', text: 'hallo' }]);
    await r.flush();
    expect(ok.calls.find((c) => c.path === '/bot/owner/logs')?.body).toEqual({ lines: [{ at: '2026-11-30T10:00:00.000Z', level: 'info', text: 'hallo' }] });
    r.stop();
  });
});
