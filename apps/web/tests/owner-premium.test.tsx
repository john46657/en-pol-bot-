import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OwnerPremium } from '../src/pages/owner/Premium';

const json = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));
const wrap = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);
afterEach(() => vi.restoreAllMocks());

const none = { active: false, tier: null, expiresAt: null, daysLeft: null, expired: false };
const overview = {
  servers: [
    { guildId: '111111111111111111', name: 'Alpha', status: 'ACTIVE', registered: true, members: 12, modulesOff: [], grant: { tier: 'premium', since: '2026-11-01T00:00:00Z', expiresAt: '2026-12-05T00:00:00Z', note: 'Partner', source: 'owner' }, state: { active: true, tier: 'premium', expiresAt: '2026-12-05T00:00:00Z', daysLeft: 4, expired: false }, soon: true, locked: [] },
    { guildId: '222222222222222222', name: 'Beta', status: 'ACTIVE', registered: true, members: 3, modulesOff: ['cad'], grant: null, state: none, soon: false, locked: ['cad'] },
  ],
  locked: { cad: 'premium' }, trial: { days: 7, tier: 'premium' }, remind: true, trialsUsed: 2,
  modules: [{ key: 'cad', name: 'CAD-Leitstelle', description: 'Einsätze' }, { key: 'support', name: 'Support-Tickets', description: 'Tickets' }],
  codes: [{ id: 'c1', hint: 'WXYZ', tier: 'premium', days: 30, note: null, createdAt: '2026-11-30T00:00:00Z', usedAt: null, usedByName: null }],
  history: [{ at: '2026-11-30T10:00:00Z', guildId: '111111111111111111', name: 'Alpha', action: 'grant', tier: 'premium', expiresAt: '2026-12-05T00:00:00Z', note: null }],
  summary: { active: 1, soon: 1, expired: 0, openCodes: 1 },
};

describe('Owner-Bereich → Premium', () => {
  it('zeigt Server mit Stand, vergibt Premium an gewählte Server und zeigt neue Codes einmal', async () => {
    const calls: { method: string; url: string; body: unknown }[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, init) => {
      const method = init?.method ?? 'GET';
      calls.push({ method, url: String(url), body: init?.body ? JSON.parse(String(init.body)) as unknown : undefined });
      if (String(url).endsWith('/owner/premium') && method === 'GET') return json(200, overview);
      if (String(url).endsWith('/premium/banner')) return json(200, { banner: null });
      if (String(url).endsWith('/owner/premium/servers')) return json(200, { results: [{ guildId: '222222222222222222', ok: true }] });
      if (String(url).endsWith('/owner/premium/codes')) return json(201, { codes: ['PREM-AAAA-BBBB-CCCC'] });
      return json(404, {});
    });
    const u = userEvent.setup();
    wrap(<OwnerPremium />);
    const beta = (await screen.findByText('Beta')).closest('tr')!;
    expect(within(beta).getByText('kein Premium')).toBeTruthy();
    expect(within(screen.getAllByText('Alpha')[0]!.closest('tr')!).getByText('Premium')).toBeTruthy();
    expect(screen.getByText('Läuft in ≤ 7 Tagen ab').nextSibling).toHaveTextContent('1');

    await u.click(within(beta).getByRole('checkbox'));
    await u.click(screen.getByRole('button', { name: 'Ausführen' }));
    expect(await screen.findByText(/Erledigt/)).toBeTruthy();
    expect(calls.find((c) => c.url.endsWith('/owner/premium/servers'))?.body).toEqual({ guildIds: ['222222222222222222'], action: 'grant', tier: 'premium', days: 30, note: null });

    await u.click(screen.getByRole('button', { name: 'Erzeugen' }));
    expect(await screen.findByText('PREM-AAAA-BBBB-CCCC')).toBeTruthy();
    expect(screen.getByText(/nicht noch einmal angezeigt/)).toBeTruthy();
  });
});
