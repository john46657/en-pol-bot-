import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OwnerControl } from '../src/pages/owner/Control';
import { ConfirmHost } from '../src/components/ui';

const json = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }));
const wrap = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}<ConfirmHost /></QueryClientProvider>);
afterEach(() => vi.restoreAllMocks());

describe('Owner-Bereich → Sperren & Wartung', () => {
  it('Wartung starten, Server aus der Liste sperren (mit Bestätigung), entsperren', async () => {
    const calls: { method: string; url: string; body: unknown }[] = [];
    let state = { maintenance: { on: false, message: '', since: null as string | null }, blockedGuilds: [] as unknown[], blockedUsers: [{ id: '456456456456456456', name: null, reason: 'Spam', at: '2026-12-01T00:00:00Z', account: { displayName: 'Böse', username: 'boese' } }] };
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, init) => {
      const method = init?.method ?? 'GET'; const u = String(url);
      calls.push({ method, url: u, body: init?.body ? JSON.parse(String(init.body)) as unknown : undefined });
      if (u.endsWith('/owner/control') && method === 'GET') return json(200, state);
      if (u.endsWith('/owner/premium')) return json(200, { servers: [{ guildId: '111111111111111111', name: 'Alpha' }] });
      if (u.endsWith('/owner/control/maintenance')) { state = { ...state, maintenance: { on: true, message: 'Update', since: '2026-12-02T10:00:00Z' } }; return json(200, state.maintenance); }
      if (u.endsWith('/owner/control/blocks')) { state = { ...state, blockedGuilds: [{ id: '111111111111111111', name: 'Alpha', reason: null, at: '2026-12-02T10:00:00Z' }] }; return json(201, state); }
      if (method === 'DELETE') return json(200, state);
      return json(404, {});
    });
    const u = userEvent.setup();
    wrap(<OwnerControl />);
    expect(await screen.findByText(/der Bot arbeitet normal/)).toBeTruthy();
    expect(screen.getByText('Böse')).toBeTruthy();
    await u.type(screen.getByLabelText('Hinweis für alle'), 'Update');
    await u.click(screen.getByRole('button', { name: 'Wartung starten' }));
    expect(await screen.findByRole('button', { name: 'Wartung beenden' })).toBeTruthy();
    expect(calls.find((c) => c.url.endsWith('/maintenance'))?.body).toEqual({ on: true, message: 'Update' });

    await u.selectOptions(await screen.findByLabelText('Server'), '111111111111111111');
    await u.click(screen.getAllByRole('button', { name: 'Sperren' })[0]!);
    expect(await screen.findByText(/„Alpha“ sperren\?/)).toBeTruthy();
    await u.click(screen.getAllByRole('button', { name: 'Sperren' }).at(-1)!);
    expect(await screen.findByText('Alpha', { selector: 'span' })).toBeTruthy();
    expect(calls.find((c) => c.url.endsWith('/owner/control/blocks'))?.body).toEqual({ kind: 'guild', id: '111111111111111111', reason: null });
    await u.click(screen.getAllByRole('button', { name: 'Entsperren' })[0]!);
    expect(calls.some((c) => c.method === 'DELETE' && c.url.endsWith('/owner/control/blocks/guild/111111111111111111'))).toBe(true);
  });
});
