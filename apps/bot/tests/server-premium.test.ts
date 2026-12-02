import { describe, expect, it, vi } from 'vitest';
import { BotApiError, type Api } from '../src/api';
import { byName } from '../src/commands';
import type { BotRuntime, Ctx } from '../src/commands/types';
import { PREMIUM_FOOTER } from '@enrp/shared';
import { displayConfig, forgetPremium, premiumBlocked, requirePremium, withPremiumFooter } from '../src/premium-state';
import { GuildConfigStore, memoryKeyValue, parseGuildConfig } from '../src/guild-config';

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
  it('status: Extras und Grenzen ohne Premium', async () => {
    const r = await run({ _sub: 'status' }, fake({ 'GET /premium': { ...status, extras: [{ key: 'branding', name: 'Eigenes Branding', locked: true }], freeLimits: [{ label: 'Ticket-Panels', max: 1 }] } }));
    expect(txt(r)).toContain('🔒 Eigenes Branding');
    expect(txt(r)).toContain('Ticket-Panels: höchstens 1');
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

describe('Premium-Extras im Bot', () => {
  const svc = (blocked: string[] | Error): Api => ({ async asUser() { throw new Error('x'); }, async service() { if (blocked instanceof Error) throw blocked; return { disabled: [], premiumBlocked: blocked } as never; } });

  it('Stand kommt vom System; System weg → nichts gesperrt', async () => {
    forgetPremium();
    expect([...(await premiumBlocked(svc(['branding']), G))]).toEqual(['branding']);
    forgetPremium();
    expect((await premiumBlocked(svc(new Error('down')), G)).size).toBe(0);
  });
  it('Sperre liefert verständliche Antwort, sonst null', async () => {
    forgetPremium();
    expect(txt(await requirePremium(svc(['server_backup']), G, 'server_backup'))).toContain('nur mit Premium');
    expect(await requirePremium(svc(['server_backup']), G, 'bot_profile')).toBeNull();
  });
  it('ohne Branding-Extra: Standardname und -farben, gespeicherte Werte bleiben unberührt', () => {
    const cfg = parseGuildConfig({ branding: { serverName: 'Revier', logoUrl: 'https://x.de/l.png', applyToAll: true }, colors: { primary: '#ff0000' } });
    const d = displayConfig(cfg, new Set(['branding']));
    expect(d.branding.serverName).toBeNull();
    expect(d.colors.primary).toBe('#3b82f6');
    expect(cfg.branding.serverName).toBe('Revier');
    expect(displayConfig(cfg, new Set())).toBe(cfg);
  });
  it('Werbe-Hinweis unter Embed bzw. Text, nie doppelt, nicht bei Formularen', () => {
    const b = new Set(['no_footer']);
    const e = withPremiumFooter({ embeds: [{ title: 'a', footer: 'Revier' }] }, b);
    expect(e.embeds![0]!.footer).toBe(`Revier · ${PREMIUM_FOOTER}`);
    expect(withPremiumFooter(e, b)).toEqual(e);
    expect(withPremiumFooter({ content: 'ok' }, b).content).toContain(PREMIUM_FOOTER);
    expect(withPremiumFooter({ content: 'ok' }, new Set()).content).toBe('ok');
    const m = { modal: { id: 'x', title: 'x', fields: [] } };
    expect(withPremiumFooter(m, b)).toBe(m);
  });
  it('/backup und /botprofil (dieser Server) ohne Premium gesperrt', async () => {
    forgetPremium();
    const api = svc(['server_backup', 'bot_profile']);
    const store = new GuildConfigStore(memoryKeyValue(), 0);
    const rt = { guildConfig: store, access: { member: async (_g: string, u: string) => ({ userId: u, roleIds: [], isOwner: true, administrator: true, manageGuild: true }), config: (g: string) => store.get(g) } } as unknown as BotRuntime;
    const guardOk = { runtime: rt };
    const b = await byName('backup')!.run({ discordId: '1', opts: { _sub: 'status' }, api, guildId: G, ...guardOk });
    const p = await byName('botprofil')!.run({ discordId: '1', opts: { _sub: 'name', name: 'X' }, api, guildId: G, ...guardOk, botProfile: { isBotOwner: async () => false } as never });
    // guard kann vorher ablehnen (Stufen-Rechte) – dann darf trotzdem nichts geändert worden sein
    expect(txt(b)).toContain("nur mit Premium");
    expect(txt(p)).toContain("nur mit Premium");
  });
});
