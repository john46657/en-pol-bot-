import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Bot, Clock, Crown, Gavel, MessageCircle, Search, ShieldOff, UserMinus, UserX } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, Card, EmptyState, ErrorState, Field, Input, Modal, Select, SkeletonRows, Tabs, Textarea } from '../../components/ui';
import type { OwnerGuild } from './types';

interface Role { id: string; name: string; color: number }
interface Member { id: string; username: string; name: string; avatar: string | null; bot: boolean; joinedAt: string; createdAt: string; roles: Role[]; timeoutUntil: string | null; isGuildOwner: boolean }
interface BanEntry { id: string; name: string; username: string; avatar: string | null; reason: string | null }

const hex = (c: number) => (c ? `#${c.toString(16).padStart(6, '0')}` : 'var(--color-muted)');
const date = (iso: string) => new Date(iso).toLocaleDateString('de-DE');
const TIMEOUTS: [number, string][] = [[5, '5 Minuten'], [60, '1 Stunde'], [360, '6 Stunden'], [1440, '1 Tag'], [10080, '1 Woche'], [40320, '28 Tage']];
/** `px`: Kantenlänge (Inline-Stil, damit Tailwind keine dynamischen Klassen braucht). */
const Avatar = ({ src, name, px = 36 }: { src: string | null; name: string; px?: number }) => (src ? <img src={src} alt="" style={{ width: px, height: px }} className="shrink-0 rounded-full" /> : <div aria-hidden style={{ width: px, height: px }} className="grid shrink-0 place-items-center rounded-full bg-panel-2 text-sm font-semibold">{name.slice(0, 1).toUpperCase()}</div>);

/** Owner-Bereich → Mitglieder: suchen, Profil + Rollen, Rollen geben/nehmen, Timeout, Kick, Ban, Direktnachricht, Bans. */
export function OwnerMembers() {
  const guilds = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[] }>('/owner/channels') });
  const [params, setParams] = useSearchParams();
  const list = guilds.data?.guilds ?? [];
  const guildId = params.get('guild') || list[0]?.id || '';
  const [tab, setTab] = useState('Mitglieder');
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <label className="text-sm font-medium" htmlFor="owner-guild">Server</label>
        <Select id="owner-guild" value={guildId} onChange={(e) => setParams({ guild: e.target.value }, { replace: true })} className="w-auto min-w-[14rem]">
          {list.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </Select>
      </div>
      {guilds.isLoading && <SkeletonRows />}
      {guilds.error && <ErrorState error={guilds.error} />}
      {guildId && <>
        <Tabs tabs={['Mitglieder', 'Bans']} active={tab} onChange={setTab} />
        {tab === 'Mitglieder' ? <MemberSearch key={guildId} guildId={guildId} /> : <Bans key={guildId} guildId={guildId} />}
      </>}
    </div>
  );
}

function MemberSearch({ guildId }: { guildId: string }) {
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => { const t = setTimeout(() => setQ(input.trim()), 350); return () => clearTimeout(t); }, [input]);
  const [selected, setSelected] = useState<string | null>(null);
  const res = useQuery({ queryKey: ['owner', 'members', guildId, q], queryFn: () => api<{ members: Member[]; roles: Role[] }>(`/owner/guilds/${guildId}/members`, { query: { q } }), retry: false });
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="card flex max-h-[75vh] flex-col p-0">
        <div className="border-b border-line p-3">
          <div className="relative"><Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" /><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Name oder Benutzername …" aria-label="Mitglied suchen" className="pl-8" /></div>
          <p className="mt-1 text-xs text-muted">{q ? 'Treffer nach Name (max. 50)' : 'Die ersten 100 Mitglieder – zum Finden lieber suchen'}</p>
        </div>
        <ul className="flex-1 divide-y divide-line overflow-y-auto">
          {res.isLoading && <li className="p-3"><SkeletonRows rows={5} /></li>}
          {res.error && <li className="p-3"><ErrorState error={res.error} /></li>}
          {res.data && !res.data.members.length && <li className="p-4"><EmptyState text="Niemand gefunden." /></li>}
          {res.data?.members.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => setSelected(m.id)} aria-current={selected === m.id ? 'true' : undefined} className={`flex w-full items-center gap-3 px-3 py-2 text-left ${selected === m.id ? 'bg-primary/10' : 'hover:bg-panel-2'}`}>
                <Avatar src={m.avatar} name={m.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 truncate text-sm font-medium">{m.name}{m.bot && <Bot size={12} aria-label="Bot" className="text-primary" />}{m.isGuildOwner && <Crown size={12} aria-label="Server-Besitzer" className="text-warning" />}</span>
                  <span className="block truncate text-xs text-muted">@{m.username}</span>
                </span>
                {m.timeoutUntil && <Badge tone="warning">Timeout</Badge>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>{selected ? <MemberDetail key={selected} guildId={guildId} userId={selected} roles={res.data?.roles ?? []} onGone={() => setSelected(null)} /> : <div className="card p-6"><EmptyState text="Mitglied auswählen" hint="Links jemanden anklicken – hier siehst du Profil und Rollen und kannst moderieren." /></div>}</div>
    </div>
  );
}

type Dialog = null | 'kick' | 'ban' | 'timeout' | 'dm';

function MemberDetail({ guildId, userId, roles, onGone }: { guildId: string; userId: string; roles: Role[]; onGone: () => void }) {
  const qc = useQueryClient();
  const base = `/owner/guilds/${guildId}/members/${userId}`;
  const q = useQuery({ queryKey: ['owner', 'member', guildId, userId], queryFn: () => api<{ member: Member | null; banned: { user: { id: string; name: string; avatar: string | null }; reason: string | null } | null }>(base), retry: false });
  const refresh = () => { void qc.invalidateQueries({ queryKey: ['owner', 'member', guildId, userId] }); void qc.invalidateQueries({ queryKey: ['owner', 'members', guildId] }); };
  const act = useMutation({ mutationFn: (f: () => Promise<unknown>) => f(), onSuccess: refresh });
  const [dialog, setDialog] = useState<Dialog>(null);
  const [roleFilter, setRoleFilter] = useState('');
  const m = q.data?.member;
  if (q.isLoading) return <div className="card p-4"><SkeletonRows rows={5} /></div>;
  if (q.error) return <div className="card p-4"><ErrorState error={q.error} /></div>;
  if (!m) return <div className="card p-4"><p className="text-sm">Gebannt{q.data?.banned?.reason ? `: ${q.data.banned.reason}` : ''}.</p></div>;
  const has = new Set(m.roles.map((r) => r.id));
  const protectedTarget = m.isGuildOwner;
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start gap-4">
          <Avatar src={m.avatar} name={m.name} px={64} />
          <div className="min-w-0 flex-1">
            <h3 className="flex items-center gap-2 text-lg font-semibold">{m.name}{m.bot && <Badge>Bot</Badge>}{m.isGuildOwner && <Badge tone="warning">Server-Besitzer</Badge>}</h3>
            <p className="text-sm text-muted">@{m.username} · ID {m.id}</p>
            <p className="mt-1 text-xs text-muted">Auf dem Server seit {date(m.joinedAt)} · Discord-Konto seit {date(m.createdAt)}</p>
            {m.timeoutUntil && <p className="mt-1 text-sm text-warning">Im Timeout bis {new Date(m.timeoutUntil).toLocaleString('de-DE')}</p>}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDialog('dm')}><MessageCircle size={14} aria-hidden className="mr-1 inline" />Direktnachricht</Button>
          {!protectedTarget && <>
            {m.timeoutUntil
              ? <Button size="sm" variant="secondary" disabled={act.isPending} onClick={() => act.mutate(() => api(`${base}/timeout`, { method: 'POST', body: { minutes: 0 } }))}><ShieldOff size={14} aria-hidden className="mr-1 inline" />Timeout aufheben</Button>
              : <Button size="sm" variant="secondary" onClick={() => setDialog('timeout')}><Clock size={14} aria-hidden className="mr-1 inline" />Timeout</Button>}
            <Button size="sm" variant="secondary" onClick={() => setDialog('kick')}><UserMinus size={14} aria-hidden className="mr-1 inline" />Kicken</Button>
            <Button size="sm" variant="danger" onClick={() => setDialog('ban')}><Gavel size={14} aria-hidden className="mr-1 inline" />Bannen</Button>
          </>}
        </div>
        {act.error && <div className="mt-2"><ErrorState error={act.error} /></div>}
      </Card>
      <Card title={`Rollen (${m.roles.length})`}>
        <Input value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} placeholder="Rolle suchen …" aria-label="Rolle suchen" className="mb-2" />
        <ul className="max-h-72 space-y-1 overflow-y-auto">
          {roles.filter((r) => !roleFilter || r.name.toLowerCase().includes(roleFilter.toLowerCase())).map((r) => (
            <li key={r.id}>
              <label className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-panel-2">
                <input type="checkbox" checked={has.has(r.id)} disabled={act.isPending} onChange={(e) => act.mutate(() => api(`${base}/roles/${r.id}`, { method: e.target.checked ? 'PUT' : 'DELETE' }))} />
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: hex(r.color) }} aria-hidden />
                <span className="truncate">{r.name}</span>
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Der Bot kann nur Rollen vergeben, die unter seiner eigenen Rolle stehen.</p>
      </Card>
      <ActionDialog kind={dialog} member={m} base={base} onClose={() => setDialog(null)} onDone={(gone) => { setDialog(null); refresh(); if (gone) onGone(); }} />
    </div>
  );
}

function ActionDialog({ kind, member, base, onClose, onDone }: { kind: Dialog; member: Member; base: string; onClose: () => void; onDone: (gone: boolean) => void }) {
  const [reason, setReason] = useState('');
  const [text, setText] = useState('');
  const [minutes, setMinutes] = useState(60);
  const [deleteHours, setDeleteHours] = useState(0);
  const run = useMutation({
    mutationFn: () => kind === 'kick' ? api(`${base}/kick`, { method: 'POST', body: { reason: reason || undefined } })
      : kind === 'ban' ? api(`${base}/ban`, { method: 'POST', body: { reason: reason || undefined, deleteHours } })
      : kind === 'timeout' ? api(`${base}/timeout`, { method: 'POST', body: { minutes, reason: reason || undefined } })
      : api(`/owner/users/${member.id}/dm`, { method: 'POST', body: { content: text } }),
    onSuccess: () => { setReason(''); setText(''); onDone(kind === 'kick' || kind === 'ban'); },
  });
  if (!kind) return null;
  const title = { kick: `${member.name} kicken`, ban: `${member.name} bannen`, timeout: `${member.name} Timeout geben`, dm: `Direktnachricht an ${member.name}` }[kind];
  return (
    <Modal open title={title} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run.mutate(); }}>
        {kind === 'dm' ? (
          <Field label="Nachricht (als Bot)">{(id) => <Textarea id={id} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} rows={4} />}</Field>
        ) : <>
          {kind === 'timeout' && <Field label="Dauer">{(id) => <Select id={id} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{TIMEOUTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>}</Field>}
          {kind === 'ban' && <Field label="Nachrichten löschen">{(id) => <Select id={id} value={deleteHours} onChange={(e) => setDeleteHours(Number(e.target.value))}><option value={0}>Keine</option><option value={1}>Letzte Stunde</option><option value={24}>Letzte 24 Stunden</option><option value={168}>Letzte 7 Tage</option></Select>}</Field>}
          <Field label="Grund (optional, steht im Discord-Audit-Log)">{(id) => <Input id={id} value={reason} maxLength={400} onChange={(e) => setReason(e.target.value)} />}</Field>
        </>}
        {run.error && <ErrorState error={run.error} />}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Abbrechen</Button>
          <Button type="submit" variant={kind === 'ban' || kind === 'kick' ? 'danger' : 'primary'} disabled={run.isPending || (kind === 'dm' && !text.trim())}>
            {kind === 'kick' ? <><UserX size={14} aria-hidden className="mr-1 inline" />Kicken</> : kind === 'ban' ? <><Ban size={14} aria-hidden className="mr-1 inline" />Bannen</> : kind === 'timeout' ? 'Timeout geben' : 'Senden'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function Bans({ guildId }: { guildId: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['owner', 'bans', guildId], queryFn: () => api<BanEntry[]>(`/owner/guilds/${guildId}/bans`), retry: false });
  const unban = useMutation({ mutationFn: (id: string) => api(`/owner/guilds/${guildId}/bans/${id}`, { method: 'DELETE' }), onSuccess: () => void qc.invalidateQueries({ queryKey: ['owner', 'bans', guildId] }) });
  const [f, setF] = useState('');
  const list = (q.data ?? []).filter((b) => !f || `${b.name} ${b.username} ${b.reason ?? ''}`.toLowerCase().includes(f.toLowerCase()));
  return (
    <div className="card space-y-3 p-3">
      <Input value={f} onChange={(e) => setF(e.target.value)} placeholder="Bans durchsuchen …" aria-label="Bans durchsuchen" />
      {q.isLoading && <SkeletonRows />}
      {q.error && <ErrorState error={q.error} />}
      {unban.error && <ErrorState error={unban.error} />}
      {q.data && !list.length && <EmptyState text={q.data.length ? 'Nichts passt zur Suche.' : 'Niemand gebannt.'} />}
      <ul className="divide-y divide-line">
        {list.map((b) => (
          <li key={b.id} className="flex items-center gap-3 py-2">
            <Avatar src={b.avatar} name={b.name} />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{b.name} <span className="font-normal text-muted">@{b.username}</span></p><p className="truncate text-xs text-muted">{b.reason || 'Kein Grund angegeben'}</p></div>
            <Button size="sm" variant="secondary" disabled={unban.isPending} onClick={() => unban.mutate(b.id)}>Entbannen</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
