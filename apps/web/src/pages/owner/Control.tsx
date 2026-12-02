import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Hammer, Server, User } from 'lucide-react';
import { api } from '../../lib/api';
import { Button, Card, EmptyState, ErrorState, Input, Select, SkeletonRows, confirmDialog } from '../../components/ui';

interface Entry { id: string; name: string | null; reason: string | null; at: string; account?: { displayName: string; username: string } | null }
interface Control { maintenance: { on: boolean; message: string; since: string | null }; blockedGuilds: Entry[]; blockedUsers: Entry[] }
interface Known { guildId: string; name: string }

const KEY = ['owner', 'control'];

/** Owner-Bereich → Sperren & Wartung: Wartungsmodus des Bots, gesperrte Server und Nutzer. */
export function OwnerControl() {
  const q = useQuery({ queryKey: KEY, queryFn: () => api<Control>('/owner/control') });
  if (q.error) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (!q.data) return <SkeletonRows rows={6} />;
  return (
    <div className="space-y-4">
      <Maintenance m={q.data.maintenance} />
      <div className="grid gap-4 xl:grid-cols-2">
        <Blocks kind="guild" list={q.data.blockedGuilds} />
        <Blocks kind="user" list={q.data.blockedUsers} />
      </div>
    </div>
  );
}

function Maintenance({ m }: { m: Control['maintenance'] }) {
  const qc = useQueryClient();
  const [message, setMessage] = useState(m.message);
  useEffect(() => setMessage(m.message), [m.message]);
  const set = useMutation({ mutationFn: (on: boolean) => api('/owner/control/maintenance', { method: 'PUT', body: { on, message: message.trim() } }), onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }) });
  return (
    <Card title={<span className="inline-flex items-center gap-2"><Hammer size={16} aria-hidden />Wartungsmodus</span>}>
      <div className={`mb-3 rounded-lg border px-3 py-2 text-sm ${m.on ? 'border-warning/50 bg-warning/10' : 'border-line'}`} role="status">
        {m.on ? <><strong className="text-warning">An</strong>{m.since && ` seit ${new Date(m.since).toLocaleString('de-DE')}`} – alle Bot-Befehle antworten nur mit dem Hinweis (außer bei dir).</> : 'Aus – der Bot arbeitet normal.'}
      </div>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); set.mutate(!m.on); }}>
        <label className="min-w-[240px] flex-1 text-xs">Hinweis für alle<Input value={message} maxLength={300} onChange={(e) => setMessage(e.target.value)} className="mt-1" placeholder="Der Bot wird gerade gewartet. Bitte versuche es später noch einmal." /></label>
        {m.on && <Button type="button" variant="secondary" disabled={set.isPending || message.trim() === m.message} onClick={() => set.mutate(true)}>Text ändern</Button>}
        <Button type="submit" variant={m.on ? 'primary' : 'danger'} disabled={set.isPending}>{m.on ? 'Wartung beenden' : 'Wartung starten'}</Button>
      </form>
      <p className="mt-2 text-xs text-muted">Der Bot übernimmt den Stand innerhalb von 30 Sekunden. Tipp: zusätzlich eine Mitteilung an alle Dashboards unter „Premium“ setzen.</p>
      {set.error && <ErrorState error={set.error} />}
    </Card>
  );
}

function Blocks({ kind, list }: { kind: 'guild' | 'user'; list: Entry[] }) {
  const qc = useQueryClient();
  const guild = kind === 'guild';
  const known = useQuery({ queryKey: ['owner', 'premium'], queryFn: () => api<{ servers: Known[] }>('/owner/premium'), enabled: guild });
  const [id, setId] = useState('');
  const [reason, setReason] = useState('');
  const done = () => { setId(''); setReason(''); void qc.invalidateQueries({ queryKey: KEY }); };
  const add = useMutation({ mutationFn: () => api('/owner/control/blocks', { method: 'POST', body: { kind, id: id.trim(), reason: reason.trim() || null } }), onSuccess: done });
  const del = useMutation({ mutationFn: (e: Entry) => api(`/owner/control/blocks/${kind}/${e.id}`, { method: 'DELETE' }), onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }) });
  const submit = async () => {
    const what = guild ? (known.data?.servers.find((s) => s.guildId === id.trim())?.name ?? id.trim()) : id.trim();
    if (!(await confirmDialog(guild ? `„${what}“ sperren? Der Bot verlässt den Server und die API verweigert dort alles.` : `Discord-Nutzer ${what} sperren? Laufende Dashboard-Sitzungen werden beendet, Bot-Befehle bekommen nur einen Hinweis.`, { title: 'Sperren', confirmLabel: 'Sperren', danger: true }))) return;
    add.mutate();
  };
  const Icon = guild ? Server : User;
  const valid = /^\d{15,25}$/.test(id.trim());
  return (
    <Card title={<span className="inline-flex items-center gap-2"><Ban size={16} aria-hidden />{guild ? 'Gesperrte Server' : 'Gesperrte Nutzer'}</span>}>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        {guild && known.data?.servers.length ? (
          <label className="min-w-[200px] flex-1 text-xs">Server<Select value={id} onChange={(e) => setId(e.target.value)} className="mt-1">
            <option value="">– Server wählen oder ID unten –</option>
            {known.data.servers.filter((s) => !list.some((e) => e.id === s.guildId)).map((s) => <option key={s.guildId} value={s.guildId}>{s.name}</option>)}
          </Select></label>
        ) : null}
        <label className="min-w-[180px] flex-1 text-xs">{guild ? 'Server-ID' : 'Discord-ID des Nutzers'}<Input value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={25} className="mt-1 font-mono" placeholder="z. B. 123456789012345678" /></label>
        <label className="min-w-[160px] flex-1 text-xs">Grund (nur für dich)<Input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className="mt-1" /></label>
        <Button type="submit" variant="danger" disabled={!valid || add.isPending}>Sperren</Button>
      </form>
      {add.error && <ErrorState error={add.error} />}
      {!list.length ? <div className="mt-3"><EmptyState text={guild ? 'Kein Server gesperrt.' : 'Niemand gesperrt.'} /></div> : (
        <ul className="mt-3 divide-y divide-line text-sm">
          {list.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-2 py-2">
              <Icon size={14} aria-hidden className="text-muted" />
              <span className="font-medium">{e.name ?? e.account?.displayName ?? e.id}</span>
              <span className="font-mono text-[11px] text-muted">{e.id}</span>
              {e.account && <span className="text-xs text-muted">Konto: {e.account.username}</span>}
              {e.reason && <span className="text-xs text-muted">· {e.reason}</span>}
              <span className="ml-auto text-xs text-muted">{new Date(e.at).toLocaleDateString('de-DE')}</span>
              <Button size="sm" variant="secondary" disabled={del.isPending} onClick={() => del.mutate(e)}>Entsperren</Button>
            </li>
          ))}
        </ul>
      )}
      {del.error && <ErrorState error={del.error} />}
    </Card>
  );
}
