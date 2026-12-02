import { describe, expect, it } from 'vitest';
import { OwnerGate, type GateClient } from '../src/owner-gate';
import type { Api } from '../src/api';

const state = { ownerId: '1', maintenance: { on: false, message: '' }, blockedGuilds: ['700000000000000002'], blockedUsers: ['600000000000000009'] };
const fakeApi = (result: unknown): Api => ({ asUser: async () => { throw new Error('no'); }, service: async <T,>() => { if (result instanceof Error) throw result; return result as T; } });
const client = () => {
  const left: string[] = [];
  const g = (id: string) => ({ id, name: `S${id.slice(-1)}`, leave: async () => { left.push(id); } });
  const c: GateClient = { guilds: { cache: { values: () => [g('700000000000000001'), g('700000000000000002')] } } };
  return { c, left };
};

describe('owner gate: Sperren & Wartung im Bot', () => {
  it('verlässt gesperrte Server und antwortet gesperrten Nutzern/Servern', async () => {
    const { c, left } = client();
    const gate = new OwnerGate(fakeApi(state), () => c);
    await gate.refresh();
    expect(left).toEqual(['700000000000000002']);
    expect(gate.message('600000000000000009', '700000000000000001')).toMatch(/Du bist/);
    expect(gate.message('600000000000000001', '700000000000000002')).toMatch(/Server/);
    expect(gate.message('600000000000000001', '700000000000000001')).toBeNull();
    expect(gate.message('1', '700000000000000002')).toBeNull(); // Owner
  });
  it('API nicht erreichbar: letzter Stand bleibt; vorher läuft alles normal', async () => {
    const { c } = client();
    const down = new OwnerGate(fakeApi(new Error('down')), () => c);
    await down.refresh();
    expect(down.message('600000000000000009', null)).toBeNull();
    const gate = new OwnerGate(fakeApi({ ...state, maintenance: { on: true, message: 'Update' } }), () => c);
    await gate.refresh();
    (gate as unknown as { api: Api }).api = fakeApi(new Error('down'));
    await gate.refresh();
    expect(gate.message('600000000000000001', null)).toBe('🛠️ Update');
  });
});
