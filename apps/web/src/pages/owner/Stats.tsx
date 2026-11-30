import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { EmptyState, ErrorState, Select, SkeletonRows } from '../../components/ui';
import type { OwnerGuild } from './types';

interface Stats {
  since: string; total: number; hours: { hour: string; count: number }[];
  topChannels: { id: string; name: string; guildId: string; guildName: string; count: number }[];
  topUsers: { id: string; name: string; avatar: string | null; bot: boolean; count: number }[];
}
const hh = (iso: string) => new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

/** Owner-Bereich → Statistik: Nachrichten je Stunde (24 h), aktivste Kanäle und Personen – aus dem Live-Feed, seit dem API-Start. */
export function OwnerStats() {
  const [guildId, setGuildId] = useState('');
  const guilds = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[] }>('/owner/channels') });
  const q = useQuery({ queryKey: ['owner', 'stats', guildId], queryFn: () => api<Stats>('/owner/stats', { query: { guildId: guildId || undefined } }), refetchInterval: 30_000 });
  const d = q.data;
  const max = Math.max(1, ...(d?.hours.map((h) => h.count) ?? [1]));
  const peak = d?.hours.reduce((a, b) => (b.count > a.count ? b : a), d.hours[0]!);
  const [table, setTable] = useState(false);
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <Select value={guildId} onChange={(e) => setGuildId(e.target.value)} aria-label="Server" className="w-auto min-w-[14rem]">
          <option value="">Alle Server</option>
          {(guilds.data?.guilds ?? []).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </Select>
        {d && <p className="text-xs text-muted">Gezählt seit {new Date(d.since).toLocaleString('de-DE')} (Start der API) · aktualisiert alle 30 s</p>}
      </div>
      {q.isLoading && <SkeletonRows rows={6} />}
      {q.error && <ErrorState error={q.error} />}
      {d && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4"><p className="text-xs text-muted">Nachrichten (24 h)</p><p className="text-3xl font-bold">{d.total.toLocaleString('de-DE')}</p></div>
            <div className="card p-4"><p className="text-xs text-muted">Ø pro Stunde</p><p className="text-3xl font-bold">{(d.total / 24).toLocaleString('de-DE', { maximumFractionDigits: 1 })}</p></div>
            <div className="card p-4"><p className="text-xs text-muted">Stärkste Stunde</p><p className="text-3xl font-bold">{peak && peak.count ? hh(peak.hour) : '—'}</p>{peak && peak.count > 0 && <p className="text-xs text-muted">{peak.count} Nachrichten</p>}</div>
          </div>
          <section className="card p-4" aria-labelledby="owner-hours">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h3 id="owner-hours" className="font-semibold">Nachrichten pro Stunde</h3>
              <button type="button" className="text-xs text-muted underline hover:text-fg" onClick={() => setTable(!table)}>{table ? 'Diagramm' : 'Als Tabelle'}</button>
            </div>
            {table ? (
              <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted"><th className="py-1 font-medium">Stunde</th><th className="py-1 text-right font-medium">Nachrichten</th></tr></thead>
                <tbody>{d.hours.map((h) => <tr key={h.hour} className="border-t border-line"><td className="py-1">{hh(h.hour)}</td><td className="py-1 text-right tabular-nums">{h.count}</td></tr>)}</tbody></table>
            ) : (
              <div>
                <div className="flex h-48 items-end gap-[2px] border-b border-line" role="img" aria-label={`Nachrichten pro Stunde, höchstens ${max}`}>
                  {d.hours.map((h) => (
                    <div key={h.hour} className="group relative flex h-full flex-1 items-end">
                      <div className="w-full rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-80" style={{ height: `${(h.count / max) * 100}%`, minHeight: h.count ? 2 : 0 }} />
                      <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded border border-line bg-panel px-2 py-1 text-xs shadow-md group-hover:block">{hh(h.hour)} · <b>{h.count}</b></div>
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-muted"><span>{hh(d.hours[0]!.hour)}</span><span>{hh(d.hours[12]!.hour)}</span><span>jetzt</span></div>
              </div>
            )}
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="card p-4">
              <h3 className="mb-2 font-semibold">Aktivste Kanäle</h3>
              {!d.topChannels.length ? <EmptyState text="Noch keine Nachrichten gezählt." /> : <ol className="space-y-2">
                {d.topChannels.map((c, i) => (
                  <li key={c.id} className="text-sm">
                    <div className="flex items-baseline gap-2"><span className="w-5 text-right text-xs text-muted">{i + 1}.</span><Link to={`/owner/channels?guild=${c.guildId}&channel=${c.id}`} className="min-w-0 flex-1 truncate hover:underline">#{c.name} <span className="text-xs text-muted">{c.guildName}</span></Link><span className="tabular-nums">{c.count}</span></div>
                    <div className="ml-7 mt-0.5 h-1.5 rounded-full bg-panel-2"><div className="h-full rounded-full bg-primary" style={{ width: `${(c.count / d.topChannels[0]!.count) * 100}%` }} /></div>
                  </li>
                ))}
              </ol>}
            </section>
            <section className="card p-4">
              <h3 className="mb-2 font-semibold">Aktivste Personen</h3>
              {!d.topUsers.length ? <EmptyState text="Noch keine Nachrichten gezählt." /> : <ol className="space-y-2">
                {d.topUsers.map((u, i) => (
                  <li key={u.id} className="text-sm">
                    <div className="flex items-center gap-2"><span className="w-5 text-right text-xs text-muted">{i + 1}.</span>{u.avatar ? <img src={u.avatar} alt="" className="size-5 rounded-full" /> : null}<span className="min-w-0 flex-1 truncate">{u.name}{u.bot && <span className="ml-1 text-xs text-muted">(Bot)</span>}</span><span className="tabular-nums">{u.count}</span></div>
                    <div className="ml-7 mt-0.5 h-1.5 rounded-full bg-panel-2"><div className="h-full rounded-full bg-primary" style={{ width: `${(u.count / d.topUsers[0]!.count) * 100}%` }} /></div>
                  </li>
                ))}
              </ol>}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
