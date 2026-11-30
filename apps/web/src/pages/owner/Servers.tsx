import { useState } from 'react';
import { Link } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, ExternalLink, Hash, LogOut, MessagesSquare, Shield, UserCog, Users, Volume2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, EmptyState, ErrorState, Field, Input, Modal, SkeletonRows } from '../../components/ui';
import type { BotStatus, OwnerServer } from './types';

const n = (v: number | null) => (v == null ? '—' : v.toLocaleString('de-DE'));

/** Owner-Bereich → Server: alle Server des Bots mit Mitgliederzahlen, Kanälen und Einladungslink. */
export function OwnerServers() {
  const q = useQuery({ queryKey: ['owner', 'servers'], queryFn: () => api<{ servers: OwnerServer[]; invite: string | null; bot: BotStatus }>('/owner/servers'), refetchInterval: 60_000 });
  const d = q.data;
  const [leaving, setLeaving] = useState<OwnerServer | null>(null);
  const total = d?.servers.reduce((s, x) => s + (x.members ?? 0), 0) ?? 0;
  return (
    <div className="space-y-4">
      {q.isLoading && <SkeletonRows rows={5} />}
      {q.error && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
      {d && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card p-4"><p className="text-xs text-muted">Server</p><p className="text-2xl font-bold">{d.servers.length}</p></div>
            <div className="card p-4"><p className="text-xs text-muted">Mitglieder gesamt</p><p className="text-2xl font-bold">{n(total)}</p></div>
            <div className="card flex flex-col gap-2 p-4">
              <p className="text-xs text-muted">Bot einladen (mit Administrator-Recht)</p>
              {d.invite ? <div className="flex flex-wrap gap-2">
                <a href={d.invite} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-fg"><ExternalLink size={14} aria-hidden />Einladen</a>
                <Button size="sm" variant="secondary" onClick={() => void navigator.clipboard?.writeText(d.invite!)}><Copy size={14} aria-hidden className="mr-1 inline" />Link kopieren</Button>
              </div> : <p className="text-sm text-muted">Nicht verfügbar (DISCORD_TOKEN fehlt).</p>}
            </div>
          </div>
          {!d.servers.length && <div className="card p-6"><EmptyState text="Noch keine Server gemeldet." hint="Der Bot meldet seine Server nach dem Start." /></div>}
          <div className="grid gap-3 lg:grid-cols-2">
            {d.servers.map((s) => (
              <article key={s.id} className="card space-y-3 p-4">
                <header className="flex items-center gap-3">
                  {s.icon ? <img src={s.icon} alt="" className="size-12 rounded-xl" /> : <div aria-hidden className="grid size-12 place-items-center rounded-xl bg-panel-2 text-lg font-bold">{s.name.slice(0, 1)}</div>}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{s.name}</h3>
                    <p className="text-xs text-muted">ID {s.id} · erstellt {new Date(s.createdAt).toLocaleDateString('de-DE')}{s.boostTier ? ` · Boost-Stufe ${s.boostTier}` : ''}</p>
                  </div>
                  {!s.reachable && <Badge tone="warning">Discord-Daten fehlen</Badge>}
                </header>
                <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                  <div><dt className="flex items-center gap-1 text-xs text-muted"><Users size={12} aria-hidden />Mitglieder</dt><dd className="font-semibold">{n(s.members)}</dd></div>
                  <div><dt className="flex items-center gap-1 text-xs text-muted"><span className="size-2 rounded-full bg-success" aria-hidden />Online</dt><dd className="font-semibold">{n(s.online)}</dd></div>
                  <div><dt className="flex items-center gap-1 text-xs text-muted"><Hash size={12} aria-hidden />Text / <Volume2 size={12} aria-hidden />Voice</dt><dd className="font-semibold">{s.textChannels} / {s.voiceChannels}</dd></div>
                  <div><dt className="flex items-center gap-1 text-xs text-muted"><Shield size={12} aria-hidden />Rollen</dt><dd className="font-semibold">{s.roles}</dd></div>
                </dl>
                {s.noAccess.length > 0 && <p className="text-xs text-warning">Bot kann {s.noAccess.length} Kanal/Kanäle nicht sehen: {s.noAccess.slice(0, 8).map((c) => `#${c}`).join(', ')}{s.noAccess.length > 8 ? ' …' : ''}</p>}
                <div className="flex flex-wrap gap-2">
                  <Link to={`/owner/channels?guild=${s.id}`} className="inline-flex items-center gap-1 rounded-md border border-line px-3 py-1.5 text-sm hover:bg-panel-2"><MessagesSquare size={14} aria-hidden />Kanäle ansehen</Link>
                  <Link to={`/owner/members?guild=${s.id}`} className="inline-flex items-center gap-1 rounded-md border border-line px-3 py-1.5 text-sm hover:bg-panel-2"><UserCog size={14} aria-hidden />Mitglieder</Link>
                  <Button size="sm" variant="ghost" className="ml-auto text-danger" onClick={() => setLeaving(s)}><LogOut size={14} aria-hidden className="mr-1 inline" />Server verlassen</Button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {leaving && <LeaveDialog server={leaving} onClose={() => setLeaving(null)} />}
    </div>
  );
}

/** Bot verlässt den Server – nur nach Eintippen des genauen Servernamens. */
function LeaveDialog({ server, onClose }: { server: OwnerServer; onClose: () => void }) {
  const [name, setName] = useState('');
  const qc = useQueryClient();
  const leave = useMutation({
    mutationFn: () => api(`/owner/guilds/${server.id}`, { method: 'DELETE', body: { confirmName: name } }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['owner'] }); onClose(); },
  });
  return (
    <Modal open title={`Bot von „${server.name}“ entfernen`} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); leave.mutate(); }}>
        <p className="text-sm">Der Bot verlässt den Server sofort. Zurück geht er nur über den Einladungslink – Einstellungen im Dashboard bleiben erhalten.</p>
        <p className="text-xs text-muted">Bis der Bot seine Serverliste neu meldet (spätestens nach ein paar Minuten), kann der Server hier noch auftauchen.</p>
        <Field label={`Zur Bestätigung „${server.name}“ eintippen`}>{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />}</Field>
        {leave.error && <ErrorState error={leave.error} />}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant="danger" disabled={leave.isPending || name.trim() !== server.name.trim()}>Server verlassen</Button>
        </div>
      </form>
    </Modal>
  );
}
