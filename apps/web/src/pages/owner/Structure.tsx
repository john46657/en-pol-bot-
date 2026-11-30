import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Folder, Hash, Megaphone, MessagesSquare, Pencil, Plus, Trash2, Volume2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, Card, confirmDialog, EmptyState, ErrorState, Field, Input, Modal, Select, SkeletonRows, Tabs, Textarea } from '../../components/ui';
import type { OwnerGuild } from './types';

type Kind = 'text' | 'voice' | 'category' | 'announcement' | 'stage' | 'forum';
interface Ch { id: string; name: string; kind: Kind; parentId: string | null; position: number; topic: string | null; slowmode: number; nsfw: boolean }
interface Role { id: string; name: string; color: number; position: number; hoist: boolean; mentionable: boolean; managed: boolean }
const KIND_LABEL: Record<Kind, string> = { text: 'Textkanal', voice: 'Sprachkanal', category: 'Kategorie', announcement: 'Ankündigungen', stage: 'Bühne', forum: 'Forum' };
const ICON = { text: Hash, voice: Volume2, category: Folder, announcement: Megaphone, stage: Volume2, forum: MessagesSquare } as const;
const SLOW: [number, string][] = [[0, 'Aus'], [5, '5 s'], [10, '10 s'], [30, '30 s'], [60, '1 Min'], [300, '5 Min'], [900, '15 Min'], [3600, '1 Std'], [21600, '6 Std']];
const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

/** Owner-Bereich → Struktur: Kanäle und Rollen eines Servers anlegen, ändern, löschen. */
export function OwnerStructure() {
  const guilds = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[] }>('/owner/channels') });
  const [params, setParams] = useSearchParams();
  const gid = params.get('guild') || guilds.data?.guilds[0]?.id || '';
  const [tab, setTab] = useState('Kanäle');
  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-3 p-3">
        <label className="text-sm font-medium" htmlFor="st-guild">Server</label>
        <Select id="st-guild" value={gid} onChange={(e) => setParams({ guild: e.target.value }, { replace: true })} className="w-auto min-w-[14rem]">
          {(guilds.data?.guilds ?? []).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </Select>
        <p className="text-xs text-muted">Änderungen gehen sofort an Discord. Grund im Discord-Audit-Log: „Owner-Bereich“.</p>
      </div>
      {guilds.error && <ErrorState error={guilds.error} />}
      {gid && <>
        <Tabs tabs={['Kanäle', 'Rollen']} active={tab} onChange={setTab} />
        {tab === 'Kanäle' ? <Channels key={gid} gid={gid} /> : <Roles key={gid} gid={gid} />}
      </>}
    </div>
  );
}

const useStructure = (gid: string) => useQuery({ queryKey: ['owner', 'structure', gid], queryFn: () => api<{ channels: Ch[]; roles: Role[] }>(`/owner/guilds/${gid}/structure`) });

function Channels({ gid }: { gid: string }) {
  const qc = useQueryClient();
  const q = useStructure(gid);
  const [edit, setEdit] = useState<Ch | 'new' | null>(null);
  const del = useMutation({ mutationFn: (id: string) => api(`/owner/guilds/${gid}/channels/${id}`, { method: 'DELETE' }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['owner', 'structure', gid] }); void qc.invalidateQueries({ queryKey: ['owner', 'channels'] }); } });
  const tree = useMemo(() => {
    const list = q.data?.channels ?? [];
    const cats = list.filter((c) => c.kind === 'category').sort((a, b) => a.position - b.position);
    const under = (pid: string | null) => list.filter((c) => c.kind !== 'category' && c.parentId === pid).sort((a, b) => (a.kind === 'voice' || a.kind === 'stage' ? 1 : 0) - (b.kind === 'voice' || b.kind === 'stage' ? 1 : 0) || a.position - b.position);
    return [{ cat: null as Ch | null, items: under(null) }, ...cats.map((c) => ({ cat: c, items: under(c.id) }))];
  }, [q.data]);
  const remove = (c: Ch) => void confirmDialog(<>„{c.name}“ ({KIND_LABEL[c.kind]}) endgültig löschen?{c.kind === 'category' ? ' Die Kanäle darin bleiben erhalten, nur ohne Kategorie.' : ' Alle Nachrichten darin sind dann weg.'}</>, { title: 'Kanal löschen', confirmLabel: 'Löschen', danger: true }).then((ok) => ok && del.mutate(c.id));
  const Row = ({ c, indent }: { c: Ch; indent?: boolean }) => {
    const Icon = ICON[c.kind];
    return (
      <li className={`group flex items-center gap-2 rounded px-2 py-1.5 hover:bg-panel-2 ${indent ? 'ml-5' : ''}`}>
        <Icon size={14} aria-hidden className="shrink-0 text-muted" />
        <span className={`min-w-0 truncate text-sm ${c.kind === 'category' ? 'font-semibold uppercase tracking-wide text-muted' : ''}`}>{c.name}</span>
        {c.slowmode > 0 && <Badge>Slowmode {SLOW.find((s) => s[0] === c.slowmode)?.[1] ?? `${c.slowmode} s`}</Badge>}
        {c.topic && <span className="hidden min-w-0 flex-1 truncate text-xs text-muted md:block">{c.topic}</span>}
        <span className="ml-auto flex shrink-0 gap-1 opacity-60 group-hover:opacity-100">
          <button type="button" onClick={() => setEdit(c)} aria-label={`${c.name} bearbeiten`} className="rounded p-1 hover:bg-panel"><Pencil size={14} aria-hidden /></button>
          <button type="button" onClick={() => remove(c)} aria-label={`${c.name} löschen`} className="rounded p-1 hover:bg-panel hover:text-danger"><Trash2 size={14} aria-hidden /></button>
        </span>
      </li>
    );
  };
  return (
    <Card title={`Kanäle (${q.data?.channels.length ?? '…'})`} actions={<Button size="sm" onClick={() => setEdit('new')}><Plus size={14} aria-hidden className="mr-1 inline" />Kanal anlegen</Button>}>
      {q.isLoading && <SkeletonRows rows={8} />}
      {q.error && <ErrorState error={q.error} />}
      {del.error && <ErrorState error={del.error} />}
      <ul className="space-y-0.5">
        {tree.map(({ cat, items }) => (
          <li key={cat?.id ?? 'none'} className="pt-1">
            {cat && <ul><Row c={cat} /></ul>}
            <ul>{items.map((c) => <Row key={c.id} c={c} indent={!!cat} />)}</ul>
          </li>
        ))}
      </ul>
      {edit && <ChannelDialog gid={gid} channel={edit === 'new' ? null : edit} categories={(q.data?.channels ?? []).filter((c) => c.kind === 'category')} onClose={() => setEdit(null)} />}
    </Card>
  );
}

function ChannelDialog({ gid, channel, categories, onClose }: { gid: string; channel: Ch | null; categories: Ch[]; onClose: () => void }) {
  const qc = useQueryClient();
  const [v, setV] = useState({ name: channel?.name ?? '', kind: (channel?.kind ?? 'text') as Kind, parentId: channel?.parentId ?? '', topic: channel?.topic ?? '', slowmode: channel?.slowmode ?? 0 });
  const textLike = v.kind === 'text' || v.kind === 'announcement' || v.kind === 'forum';
  const save = useMutation({
    mutationFn: () => channel
      ? api(`/owner/guilds/${gid}/channels/${channel.id}`, { method: 'PATCH', body: { name: v.name, ...(channel.kind !== 'category' ? { parentId: v.parentId || null } : {}), ...(textLike ? { topic: v.topic || null } : {}), ...(v.kind === 'text' ? { slowmode: v.slowmode } : {}) } })
      : api(`/owner/guilds/${gid}/channels`, { method: 'POST', body: { name: v.name, kind: v.kind, parentId: v.kind !== 'category' ? v.parentId || null : null, topic: textLike ? v.topic || null : null, slowmode: v.kind === 'text' ? v.slowmode : undefined } }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['owner', 'structure', gid] }); void qc.invalidateQueries({ queryKey: ['owner', 'channels'] }); onClose(); },
  });
  return (
    <Modal open title={channel ? `„${channel.name}“ bearbeiten` : 'Kanal anlegen'} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        {!channel && <Field label="Art">{(id) => <Select id={id} value={v.kind} onChange={(e) => setV({ ...v, kind: e.target.value as Kind })}>{(Object.keys(KIND_LABEL) as Kind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</Select>}</Field>}
        <Field label="Name">{(id) => <Input id={id} value={v.name} maxLength={100} onChange={(e) => setV({ ...v, name: e.target.value })} autoFocus />}</Field>
        {v.kind !== 'category' && <Field label="Kategorie">{(id) => <Select id={id} value={v.parentId} onChange={(e) => setV({ ...v, parentId: e.target.value })}><option value="">Ohne Kategorie</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}</Field>}
        {textLike && <Field label="Thema">{(id) => <Textarea id={id} rows={2} maxLength={1024} value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })} />}</Field>}
        {v.kind === 'text' && <Field label="Slowmode">{(id) => <Select id={id} value={v.slowmode} onChange={(e) => setV({ ...v, slowmode: Number(e.target.value) })}>{SLOW.map(([s, l]) => <option key={s} value={s}>{l}</option>)}</Select>}</Field>}
        {save.error && <ErrorState error={save.error} />}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Abbrechen</Button><Button type="submit" disabled={!v.name.trim() || save.isPending}>{channel ? 'Speichern' : 'Anlegen'}</Button></div>
      </form>
    </Modal>
  );
}

function Roles({ gid }: { gid: string }) {
  const qc = useQueryClient();
  const q = useStructure(gid);
  const [edit, setEdit] = useState<Role | 'new' | null>(null);
  const [f, setF] = useState('');
  const del = useMutation({ mutationFn: (id: string) => api(`/owner/guilds/${gid}/roles/${id}`, { method: 'DELETE' }), onSuccess: () => void qc.invalidateQueries({ queryKey: ['owner', 'structure', gid] }) });
  const list = (q.data?.roles ?? []).filter((r) => !f || r.name.toLowerCase().includes(f.toLowerCase()));
  return (
    <Card title={`Rollen (${q.data?.roles.length ?? '…'})`} actions={<Button size="sm" onClick={() => setEdit('new')}><Plus size={14} aria-hidden className="mr-1 inline" />Rolle anlegen</Button>}>
      <Input value={f} onChange={(e) => setF(e.target.value)} placeholder="Rolle suchen …" aria-label="Rolle suchen" className="mb-2" />
      {q.isLoading && <SkeletonRows rows={8} />}
      {q.error && <ErrorState error={q.error} />}
      {del.error && <ErrorState error={del.error} />}
      {q.data && !list.length && <EmptyState text="Keine Rolle gefunden." />}
      <ul className="divide-y divide-line">
        {list.map((r) => (
          <li key={r.id} className="group flex items-center gap-2 py-2">
            <span className="size-3 shrink-0 rounded-full border border-line" style={{ background: r.color ? hex(r.color) : 'transparent' }} aria-hidden />
            <span className="min-w-0 flex-1 truncate text-sm">{r.name}</span>
            {r.managed && <Badge>Integration</Badge>}{r.hoist && <Badge>getrennt angezeigt</Badge>}{r.mentionable && <Badge>erwähnbar</Badge>}
            {!r.managed && <span className="flex shrink-0 gap-1 opacity-60 group-hover:opacity-100">
              <button type="button" onClick={() => setEdit(r)} aria-label={`${r.name} bearbeiten`} className="rounded p-1 hover:bg-panel-2"><Pencil size={14} aria-hidden /></button>
              <button type="button" onClick={() => void confirmDialog(`Rolle „${r.name}“ endgültig löschen? Alle verlieren sie sofort.`, { title: 'Rolle löschen', confirmLabel: 'Löschen', danger: true }).then((ok) => ok && del.mutate(r.id))} aria-label={`${r.name} löschen`} className="rounded p-1 hover:bg-panel-2 hover:text-danger"><Trash2 size={14} aria-hidden /></button>
            </span>}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Rechte der Rollen stellst du weiter in Discord ein. Der Bot kann nur Rollen unterhalb seiner eigenen ändern; Rollen von Integrationen (Bots) gar nicht.</p>
      {edit && <RoleDialog gid={gid} role={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </Card>
  );
}

function RoleDialog({ gid, role, onClose }: { gid: string; role: Role | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [v, setV] = useState({ name: role?.name ?? '', color: role?.color ? hex(role.color) : '#99aab5', noColor: role ? !role.color : false, hoist: role?.hoist ?? false, mentionable: role?.mentionable ?? false });
  const save = useMutation({
    mutationFn: () => { const body = { name: v.name, color: v.noColor ? 0 : parseInt(v.color.slice(1), 16), hoist: v.hoist, mentionable: v.mentionable }; return role ? api(`/owner/guilds/${gid}/roles/${role.id}`, { method: 'PATCH', body }) : api(`/owner/guilds/${gid}/roles`, { method: 'POST', body }); },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['owner', 'structure', gid] }); onClose(); },
  });
  return (
    <Modal open title={role ? `Rolle „${role.name}“ bearbeiten` : 'Rolle anlegen'} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <Field label="Name">{(id) => <Input id={id} value={v.name} maxLength={100} onChange={(e) => setV({ ...v, name: e.target.value })} autoFocus />}</Field>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-medium">Farbe</span>
          <input type="color" value={v.color} disabled={v.noColor} onChange={(e) => setV({ ...v, color: e.target.value })} aria-label="Rollenfarbe" className="h-8 w-12 cursor-pointer rounded border border-line bg-transparent disabled:opacity-40" />
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={v.noColor} onChange={(e) => setV({ ...v, noColor: e.target.checked })} />keine Farbe</label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.hoist} onChange={(e) => setV({ ...v, hoist: e.target.checked })} />In der Mitgliederliste getrennt anzeigen</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.mentionable} onChange={(e) => setV({ ...v, mentionable: e.target.checked })} />Jeder darf die Rolle erwähnen</label>
        {!role && <p className="text-xs text-muted">Neue Rollen haben keine Rechte – die stellst du in Discord ein.</p>}
        {save.error && <ErrorState error={save.error} />}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Abbrechen</Button><Button type="submit" disabled={!v.name.trim() || save.isPending}>{role ? 'Speichern' : 'Anlegen'}</Button></div>
      </form>
    </Modal>
  );
}
