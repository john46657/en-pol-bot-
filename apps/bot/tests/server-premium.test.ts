import { describe, expect, it, vi } from 'vitest';
import { BotApiError, type Api } from '../src/api';
import { byName } from '../src/commands';
import type { BotRuntime, Ctx } from '../src/commands/types';

const G = '700000000000000001';
const calls: { method: string; path: string; body?: unknown }[] = [];
const fake = (routes: Record<string, unknown>): Api => ({
  async asUser(_d, method, path, body) { calls.push({ method, path, body }); const r = routes[`${method} ${path}`]; if (r === undefined) throw new BotApiError(404, 'NOT_FOUND', 'no route'); if (r instanceof BotApiError) throw r; return r as never; },
  async service() { throw new Error('nicht erwartet'); },
});
const run = (opts: Record<string, string>, api: Api, o: Partial<Ctx> = {}) => byName('premium')!.run({ discordId: '123456789012345678', opts, api, guildId: G, ...o });
const txt = (r: unknown) => JSON.stringify(r);
const status = { server: 'EN Polizei', active: false, permanent: false, expiresAt: null, daysLeft: 0, expiringSoon: false, enforced: true, modules: [{ key: 'cad', name: 'CAD-Leitstelle', locked: true }], info: 'Frag den Owner', link: 'https://example.org' };

describe('/premium', () => {
  it('status: ohne Premium gesperrte Module und Hinweis, wie man Premium bekommt', async () => {
    const r = await run({ _sub: 'status' }, fake({ 'GET /premium': status }));
    expect(r.ephemeral).toBe(true);
    expect(txt(r)).toContain('Kein Premium');
    expect(txt(r)).toContain('🔒 CAD-Leitstelle');
    expect(txt(r)).toContain('Frag den Owner');
  });
  it('status: aktiv, läuft bald ab', async () => {
    const r = await run({ _sub: 'status' }, fake({ 'GET /premium': { ...status, active: true, expiresAt: '2026-12-05T00:00:00Z', daysLeft: 3, expiringSoon: true } }));
    expect(txt(r)).toContain('Premium aktiv');
    expect(txt(r)).toContain('✅ CAD-Leitstelle');
    expect(txt(r)).toContain('Noch 3 Tage');
  });
  it('einloesen: sendet den Code und registriert die Befehle neu', async () => {
    const reregister = vi.fn(async () => undefined);
    const r = await run({ _sub: 'einloesen', code: ' prem-abcd-efgh-jkmn ' }, fake({ 'POST /premium/redeem': { expiresAt: '2027-01-01T00:00:00Z', permanent: false, added: '30 Tage' } }), { runtime: { reregister } as unknown as BotRuntime });
    expect(calls.at(-1)).toEqual({ method: 'POST', path: '/premium/redeem', body: { code: 'prem-abcd-efgh-jkmn' } });
    expect(txt(r)).toContain('30 Tage');
    expect(reregister).toHaveBeenCalledWith(G);
  });
  it('einloesen: Fehler der API (ungültig, fehlendes Recht) verständlich', async () => {
    const bad = await run({ _sub: 'einloesen', code: 'x' }, fake({ 'POST /premium/redeem': new BotApiError(400, 'VALIDATION_FAILED', 'Das ist kein gültiger Premium-Code (Format: PREM-XXXX-XXXX-XXXX).') }));
    expect(txt(bad)).toContain('kein gültiger Premium-Code');
    const denied = await run({ _sub: 'einloesen', code: 'x' }, fake({ 'POST /premium/redeem': new BotApiError(403, 'PERMISSION_DENIED', 'Dafür fehlt dir die Berechtigung.', undefined, 'PERMISSION', 'modules.manage') }));
    expect(txt(denied)).toContain('modules.manage');
  });
  it('in Direktnachrichten nicht möglich', async () => {
    const r = await run({ _sub: 'status' }, fake({}), { guildId: undefined });
    expect(txt(r)).toContain('je Server');
  });
});
