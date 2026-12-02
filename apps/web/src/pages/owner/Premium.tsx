import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, Copy, Gem, KeyRound, Plus, Save } from 'lucide-react';
import { api } from '../../lib/api';
import { errText } from '../../lib/tickets';
import { Toggle } from '../../components/ApplicationSettings';
import { Badge, Button, Card, EmptyState, ErrorState, Field, Input, Modal, Select, SkeletonRows, Textarea, confirmDialog, fmt } from '../../components/ui';

type Limits = { ticketPanels: number; ticketCategories: number; mbTemplates: number };
interface Config { enabled: boolean; modules: string[]; info: string | null; link: string | null; remindDays: number; extras: string[]; freeLimits: Limits }
interface ServerRow { id: string; guildId: string; name: string; status: string; active: boolean; expiresAt: string | null; hadPremium: boolean; permanent: boolean; daysLeft: number | null; source: string | null; note: string | null }
interface CodeRow { id: string; code: string; days: number | null; duration: string; maxUses: number; uses: number; validUntil: string | null; note: string | null; createdAt: string; state: 'OPEN' | 'USED' | 'EXPIRED' | 'REVOKED' }
interface Overview { config: Config; eligibleModules: { key: string; name: string }[]; extras: readonly { key: string; name: string; description: string }[]; limitLabels: Record<keyof Limits, string>; servers: ServerRow[]; codes: CodeRow[]; redemptions: { id: string; at: string; server: string; code: string; afterUntil: string | null }[] }

const CODE_STATE: Record<CodeRow['state'], { label: string; tone: 'success' | 'neutral' | 'warning' | 'danger' }> = {
  OPEN: { label: 'Offen', tone: 'success' }, USED: { label: 'Eingelöst', tone: 'neutral' }, EXPIRED: { label: 'Abgelaufen', tone: 'warning' }, REVOKED: { label: 'Gesperrt', tone: 'danger' },
};
/** Vorgaben für die Laufzeit; „0“ = dauerhaft. */
const DURATIONS = [{ v: '7', l: '7 Tage' }, { v: '30', l: '30 Tage' }, { v: '90', l: '90 Tage' }, { v: '365', l: '1 Jahr' }, { v: '0', l: 'Dauerhaft' }];
const toDays = (v: string) => (v === '0' ? null : Number(v));

/** Owner-Bereich → Premium: welche Module Premium brauchen, Premium je Server vergeben/entziehen, Codes erzeugen und sperren. */
export function OwnerPremium() {
  const q = useQuery({ queryKey: ['owner', 'premium'], queryFn: () => api<Overview>('/owner/premium') });
  if (q.isLoading) return <SkeletonRows rows={6} />;
  if (q.error || !q.data) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  const d = q.data;
  const active = d.servers.filter((s) => s.active).length;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><p className="text-xs text-muted">Server mit Premium</p><p className="text-2xl font-bold">{active} <span className="text-base font-normal text-muted">/ {d.servers.length}</span></p></div>
        <div className="card p-4"><p className="text-xs text-muted">Offene Codes</p><p className="text-2xl font-bold">{d.codes.filter((c) => c.state === 'OPEN').length}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">Sperre</p><p className="text-2xl font-bold">{d.config.enabled ? 'aktiv' : 'aus'}</p><p className="text-xs text-muted">{d.config.modules.length} Premium-Modul(e) · {d.config.extras.length} Extra(s)</p></div>
      </div>
      <ConfigCard overview={d} />
      <ServersCard servers={d.servers} />
      <CodesCard codes={d.codes} redemptions={d.redemptions} />
    </div>
  );
}

function ConfigCard({ overview }: { overview: Overview }) {
  const qc = useQueryClient();
  const [c, setC] = useState<Config>(overview.config);
  useEffect(() => setC(overview.config), [overview.config]);
  const save = useMutation({
    mutationFn: () => api<Config>('/owner/premium/config', { method: 'PUT', body: { ...c, info: c.info ?? '', link: c.link ?? '' } }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['owner', 'premium'] }),
  });
  const dirty = JSON.stringify(c) !== JSON.stringify(overview.config);
  const toggleModule = (k: string) => setC({ ...c, modules: c.modules.includes(k) ? c.modules.filter((m) => m !== k) : [...c.modules, k] });
  const toggleExtra = (k: string) => setC({ ...c, extras: c.extras.includes(k) ? c.extras.filter((m) => m !== k) : [...c.extras, k] });
  const setLimit = (k: keyof Limits, v: string) => setC({ ...c, freeLimits: { ...c.freeLimits, [k]: Math.max(0, Math.min(1000, Number(v) || 0)) } });
  return (
    <Card title="Einstellungen" actions={save.isSuccess && !dirty ? <span className="text-xs text-success">Gespeichert</span> : null}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <div className="flex items-start gap-3 rounded-lg border border-line p-3">
          <Toggle label="Premium-Sperre aktiv" checked={c.enabled} onChange={(v) => setC({ ...c, enabled: v })} />
          <div><p className="font-medium">Premium-Sperre aktiv</p><p className="text-xs text-muted">Aus: alle Module sind überall frei, Premium ist nur ein Abzeichen. An: die gewählten Module sind auf Servern ohne Premium gesperrt (Dashboard, API, Discord-Befehle). Daten bleiben immer erhalten.</p></div>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Premium-Module</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {overview.eligibleModules.map((m) => (
              <label key={m.key} className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2 text-sm hover:bg-panel-2">
                <input type="checkbox" checked={c.modules.includes(m.key)} onChange={() => toggleModule(m.key)} />{m.name}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">Das Grundsystem (Benutzer, Rollen, Einstellungen) ist nie Premium.</p>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Premium-Extras <span className="font-normal text-muted">(nur mit Premium)</span></legend>
          <div className="grid gap-2 md:grid-cols-2">
            {overview.extras.map((x) => (
              <label key={x.key} className="flex cursor-pointer items-start gap-2 rounded-md border border-line px-3 py-2 text-sm hover:bg-panel-2">
                <input type="checkbox" className="mt-1" checked={c.extras.includes(x.key)} onChange={() => toggleExtra(x.key)} />
                <span><span className="font-medium">{x.name}</span><span className="block text-xs text-muted">{x.description}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {c.extras.includes('limits') && (
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Grenzen ohne Premium</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(overview.limitLabels) as (keyof Limits)[]).map((k) => (
                <Field key={k} label={`Max. ${overview.limitLabels[k]}`}>{(id) => <Input id={id} type="number" min={0} max={1000} value={c.freeLimits[k]} onChange={(e) => setLimit(k, e.target.value)} />}</Field>
              ))}
            </div>
            <p className="mt-1 text-xs text-muted">Bereits vorhandene Einträge bleiben erhalten – nur neue werden ohne Premium abgelehnt. Mit Premium gibt es keine Grenze.</p>
          </fieldset>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Hinweis für Server ohne Premium" hint="z. B. wie man Premium bekommt">{(id) => <Textarea id={id} rows={3} maxLength={500} value={c.info ?? ''} onChange={(e) => setC({ ...c, info: e.target.value || null })} />}</Field>
          <div className="space-y-3">
            <Field label="Link (optional, https)">{(id) => <Input id={id} type="url" placeholder="https://…" value={c.link ?? ''} onChange={(e) => setC({ ...c, link: e.target.value || null })} />}</Field>
            <Field label="Hinweis „läuft bald ab“ ab … Tagen vorher" hint="0 = nie">{(id) => <Input id={id} type="number" min={0} max={60} value={c.remindDays} onChange={(e) => setC({ ...c, remindDays: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })} />}</Field>
          </div>
        </div>
        {save.error && <p role="alert" className="text-sm text-danger">{errText(save.error)}</p>}
        <div className="flex justify-end"><Button type="submit" disabled={!dirty || save.isPending}><Save size={14} aria-hidden className="mr-1 inline" />Speichern</Button></div>
      </form>
    </Card>
  );
}

function ServersCard({ servers }: { servers: ServerRow[] }) {
  const qc = useQueryClient();
  const [granting, setGranting] = useState<ServerRow | null>(null);
  const revoke = useMutation({
    mutationFn: (s: ServerRow) => api(`/owner/premium/servers/${s.id}`, { method: 'DELETE' }),
    onSettled: () => void qc.invalidateQueries({ queryKey: ['owner', 'premium'] }),
  });
  return (
    <Card title="Server">
      {!servers.length ? <EmptyState text="Noch keine registrierten Server." /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-line text-left text-xs text-muted"><th className="py-2 pr-3">Server</th><th className="py-2 pr-3">Premium</th><th className="py-2 pr-3">Notiz</th><th className="py-2" /></tr></thead>
            <tbody>{servers.map((s) => (
              <tr key={s.id} className="border-b border-line/60">
                <td className="py-2 pr-3"><p className="font-medium">{s.name}</p><p className="text-xs text-muted">{s.guildId}{s.status !== 'ACTIVE' ? ' · deaktiviert' : ''}</p></td>
                <td className="py-2 pr-3">
                  {s.active ? <Badge tone="success">{s.permanent ? 'Dauerhaft' : `bis ${fmt(s.expiresAt!)}`}</Badge> : s.hadPremium ? <Badge tone="warning">abgelaufen</Badge> : <Badge>kein Premium</Badge>}
                  {s.active && !s.permanent && <span className="ml-2 text-xs text-muted">noch {s.daysLeft} T.</span>}
                  {s.source === 'CODE' && <span className="ml-2 text-xs text-muted">per Code</span>}
                </td>
                <td className="max-w-[16rem] truncate py-2 pr-3 text-xs text-muted">{s.note ?? '—'}</td>
                <td className="py-2 text-right whitespace-nowrap">
                  <Button size="sm" variant="secondary" disabled={s.permanent} onClick={() => setGranting(s)}><Plus size={14} aria-hidden className="mr-1 inline" />{s.active ? 'Verlängern' : 'Vergeben'}</Button>
                  {s.active && <Button size="sm" variant="ghost" className="ml-1 text-danger" onClick={() => void confirmDialog(`Premium für „${s.name}“ sofort beenden? Premium-Module werden dort gesperrt (Daten bleiben).`, { title: 'Premium entziehen', confirmLabel: 'Entziehen' }).then((ok) => ok && revoke.mutate(s))}>Entziehen</Button>}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {revoke.error && <p role="alert" className="mt-2 text-sm text-danger">{errText(revoke.error)}</p>}
      {granting && <GrantDialog server={granting} onClose={() => setGranting(null)} />}
    </Card>
  );
}

function GrantDialog({ server, onClose }: { server: ServerRow; onClose: () => void }) {
  const qc = useQueryClient();
  const [dur, setDur] = useState('30');
  const [note, setNote] = useState(server.note ?? '');
  const grant = useMutation({
    mutationFn: () => api(`/owner/premium/servers/${server.id}`, { method: 'POST', body: { days: toDays(dur), note: note.trim() || null } }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['owner', 'premium'] }); onClose(); },
  });
  return (
    <Modal open title={`Premium für „${server.name}“`} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); grant.mutate(); }}>
        {server.active && <p className="text-sm text-muted">Premium läuft noch – die Laufzeit wird ab dem bisherigen Ende angehängt.</p>}
        <Field label="Laufzeit">{(id) => <Select id={id} value={dur} onChange={(e) => setDur(e.target.value)}>{DURATIONS.map((d) => <option key={d.v} value={d.v}>{d.l}</option>)}</Select>}</Field>
        <Field label="Notiz (nur für dich)">{(id) => <Input id={id} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
        {grant.error && <p role="alert" className="text-sm text-danger">{errText(grant.error)}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Abbrechen</Button><Button type="submit" disabled={grant.isPending}><Gem size={14} aria-hidden className="mr-1 inline" />Vergeben</Button></div>
      </form>
    </Modal>
  );
}

function CodesCard({ codes, redemptions }: { codes: CodeRow[]; redemptions: Overview['redemptions'] }) {
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const revoke = useMutation({
    mutationFn: (c: CodeRow) => api(`/owner/premium/codes/${c.id}`, { method: 'DELETE' }),
    onSettled: () => void qc.invalidateQueries({ queryKey: ['owner', 'premium'] }),
  });
  return (
    <Card title="Premium-Codes" actions={<Button size="sm" onClick={() => setCreating(true)}><KeyRound size={14} aria-hidden className="mr-1 inline" />Codes erzeugen</Button>}>
      <p className="mb-3 text-xs text-muted">Server-Admins lösen Codes im Dashboard (Server & Module) oder mit <code>/premium einloesen</code> ein. Gespeichert wird nur ein Hash – den vollständigen Code siehst du nur direkt nach dem Erzeugen.</p>
      {!codes.length ? <EmptyState text="Noch keine Codes." /> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-line text-left text-xs text-muted"><th className="py-2 pr-3">Code</th><th className="py-2 pr-3">Laufzeit</th><th className="py-2 pr-3">Genutzt</th><th className="py-2 pr-3">Einlösbar bis</th><th className="py-2 pr-3">Status</th><th className="py-2 pr-3">Notiz</th><th className="py-2" /></tr></thead>
            <tbody>{codes.map((c) => (
              <tr key={c.id} className="border-b border-line/60">
                <td className="py-2 pr-3 font-mono text-xs">{c.code}</td>
                <td className="py-2 pr-3">{c.duration}</td>
                <td className="py-2 pr-3">{c.uses} / {c.maxUses}</td>
                <td className="py-2 pr-3 text-xs">{c.validUntil ? fmt(c.validUntil) : 'unbegrenzt'}</td>
                <td className="py-2 pr-3"><Badge tone={CODE_STATE[c.state].tone}>{CODE_STATE[c.state].label}</Badge></td>
                <td className="max-w-[12rem] truncate py-2 pr-3 text-xs text-muted">{c.note ?? '—'}</td>
                <td className="py-2 text-right">{c.state === 'OPEN' && <Button size="sm" variant="ghost" className="text-danger" onClick={() => void confirmDialog('Code sperren? Er kann danach nicht mehr eingelöst werden (bereits vergebenes Premium bleibt).', { title: 'Code sperren', confirmLabel: 'Sperren' }).then((ok) => ok && revoke.mutate(c))}><Ban size={14} aria-hidden className="mr-1 inline" />Sperren</Button>}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {redemptions.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-medium">Letzte Einlösungen ({redemptions.length})</summary>
          <ul className="mt-2 space-y-1 text-sm">{redemptions.map((r) => <li key={r.id} className="flex flex-wrap gap-x-2"><span className="text-muted">{fmt(r.at)}</span><span className="font-medium">{r.server}</span><span className="font-mono text-xs">{r.code}</span><span className="text-muted">→ {r.afterUntil ? `bis ${fmt(r.afterUntil)}` : 'dauerhaft'}</span></li>)}</ul>
        </details>
      )}
      {revoke.error && <p role="alert" className="mt-2 text-sm text-danger">{errText(revoke.error)}</p>}
      {creating && <CreateCodesDialog onClose={() => setCreating(false)} />}
    </Card>
  );
}

function CreateCodesDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ count: 1, dur: '30', maxUses: 1, valid: '0', note: '' });
  const [copied, setCopied] = useState(false);
  const create = useMutation({
    mutationFn: () => api<{ codes: string[]; duration: string; validUntil: string | null }>('/owner/premium/codes', { method: 'POST', body: { count: f.count, days: toDays(f.dur), maxUses: f.maxUses, validDays: f.valid === '0' ? null : Number(f.valid), note: f.note.trim() || null } }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['owner', 'premium'] }),
  });
  const copy = (t: string) => { void navigator.clipboard?.writeText(t).then(() => setCopied(true)); };
  if (create.data) return (
    <Modal open title="Codes erzeugt" onClose={onClose}>
      <div className="space-y-3">
        <p className="rounded-md border border-warning/50 bg-warning/10 p-2 text-sm">Jetzt kopieren – die vollständigen Codes werden <strong>nicht</strong> noch einmal angezeigt.</p>
        <p className="text-sm text-muted">Laufzeit je Einlösung: {create.data.duration}{create.data.validUntil ? ` · einlösbar bis ${fmt(create.data.validUntil)}` : ''}</p>
        <pre className="max-h-64 overflow-auto rounded-md bg-panel-2 p-3 font-mono text-sm">{create.data.codes.join('\n')}</pre>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => copy(create.data.codes.join('\n'))}><Copy size={14} aria-hidden className="mr-1 inline" />{copied ? 'Kopiert' : 'Alle kopieren'}</Button>
          <Button onClick={onClose}>Fertig</Button>
        </div>
      </div>
    </Modal>
  );
  return (
    <Modal open title="Premium-Codes erzeugen" onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Anzahl Codes">{(id) => <Input id={id} type="number" min={1} max={50} value={f.count} onChange={(e) => setF({ ...f, count: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })} />}</Field>
          <Field label="Laufzeit je Einlösung">{(id) => <Select id={id} value={f.dur} onChange={(e) => setF({ ...f, dur: e.target.value })}>{DURATIONS.map((d) => <option key={d.v} value={d.v}>{d.l}</option>)}</Select>}</Field>
          <Field label="Einlösungen je Code" hint="auf verschiedenen Servern">{(id) => <Input id={id} type="number" min={1} max={1000} value={f.maxUses} onChange={(e) => setF({ ...f, maxUses: Math.max(1, Math.min(1000, Number(e.target.value) || 1)) })} />}</Field>
          <Field label="Einlösbar">{(id) => <Select id={id} value={f.valid} onChange={(e) => setF({ ...f, valid: e.target.value })}><option value="0">unbegrenzt</option><option value="7">7 Tage</option><option value="30">30 Tage</option><option value="90">90 Tage</option></Select>}</Field>
        </div>
        <Field label="Notiz (z. B. Gewinnspiel, Kunde)">{(id) => <Input id={id} maxLength={200} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field>
        {create.error && <p role="alert" className="text-sm text-danger">{errText(create.error)}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={onClose}>Abbrechen</Button><Button type="submit" disabled={create.isPending}>Erzeugen</Button></div>
      </form>
    </Modal>
  );
}
