import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, Check, Copy, Gem, KeyRound, Lock, Megaphone, Plus, Save, Trash2 } from 'lucide-react';
import { PREMIUM_TIER_LABEL, premiumDaysLabel, type PremiumTier } from '@enrp/shared';
import { api } from '../../lib/api';
import { Badge, Button, Card, EmptyState, ErrorState, Input, Select, SkeletonRows, confirmDialog } from '../../components/ui';

interface State { active: boolean; tier: PremiumTier | null; expiresAt: string | null; daysLeft: number | null; expired: boolean }
interface ServerRow { guildId: string; name: string; status: string; registered: boolean; members: number; modulesOff: string[]; grant: { tier: PremiumTier; since: string; expiresAt: string | null; note: string | null; source: string } | null; state: State; soon: boolean; locked: string[] }
interface Code { id: string; hint: string; tier: PremiumTier; days: number | null; note: string | null; createdAt: string; usedAt: string | null; usedByName: string | null }
interface History { at: string; guildId: string; name: string; action: 'grant' | 'extend' | 'revoke' | 'redeem' | 'trial'; tier: PremiumTier | null; expiresAt: string | null; note: string | null }
interface Overview { servers: ServerRow[]; locked: Record<string, PremiumTier>; trial: { days: number; tier: PremiumTier }; remind: boolean; trialsUsed: number; modules: { key: string; name: string; description: string }[]; codes: Code[]; history: History[]; summary: { active: number; soon: number; expired: number; openCodes: number } }
interface Banner { text: string; level: 'info' | 'warning' | 'danger'; until: string | null }

const KEY = ['owner', 'premium'];
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : 'unbegrenzt');
const ACTION: Record<History['action'], string> = { grant: 'vergeben', extend: 'verlängert', revoke: 'entzogen', redeem: 'Code eingelöst', trial: 'Testphase gestartet' };
const DAY_CHOICES = [7, 14, 30, 90, 180, 365];

/** Owner-Bereich → Premium: Premium je Server, Modul-Sperren, Codes, Verlauf, Mitteilung an alle Dashboards. */
export function OwnerPremium() {
  const q = useQuery({ queryKey: KEY, queryFn: () => api<Overview>('/owner/premium') });
  if (q.error) return <ErrorState error={q.error} onRetry={() => void q.refetch()} />;
  if (!q.data) return <SkeletonRows rows={6} />;
  const d = q.data;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Server mit Premium" value={d.summary.active} />
        <Stat label="Läuft in ≤ 7 Tagen ab" value={d.summary.soon} tone={d.summary.soon ? 'warning' : undefined} />
        <Stat label="Abgelaufen" value={d.summary.expired} />
        <Stat label="Offene Codes" value={d.summary.openCodes} />
      </div>
      <Servers data={d} />
      <div className="grid gap-4 xl:grid-cols-2">
        <Modules data={d} />
        <Codes data={d} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <TrialCard data={d} />
        <BannerCard />
      </div>
      <div>
        <Card title="Verlauf">
          {!d.history.length ? <EmptyState text="Noch nichts passiert." /> : (
            <ol className="max-h-96 divide-y divide-line overflow-y-auto text-sm">
              {d.history.map((h, i) => (
                <li key={i} className="flex flex-wrap items-baseline gap-x-2 py-2">
                  <span className="font-medium">{h.name}</span>
                  <span className="text-muted">{ACTION[h.action]}</span>
                  {h.tier && <Badge tone="warning">{PREMIUM_TIER_LABEL[h.tier]}</Badge>}
                  {h.action !== 'revoke' && <span className="text-xs text-muted">bis {date(h.expiresAt)}</span>}
                  {h.note && <span className="text-xs text-muted">· {h.note}</span>}
                  <time className="ml-auto text-xs text-muted" dateTime={h.at}>{new Date(h.at).toLocaleString('de-DE')}</time>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: 'warning' }) {
  return <div className="rounded-lg border border-line bg-panel p-3"><p className="text-xs text-muted">{label}</p><p className={`text-2xl font-bold ${tone === 'warning' ? 'text-warning' : ''}`}>{value}</p></div>;
}

function StateBadge({ s }: { s: ServerRow }) {
  if (s.state.active) return <span className="inline-flex flex-wrap items-center gap-1.5"><Badge tone="warning">{PREMIUM_TIER_LABEL[s.state.tier!]}</Badge><span className={`text-xs ${s.soon ? 'font-semibold text-warning' : 'text-muted'}`}>{s.state.expiresAt ? `bis ${date(s.state.expiresAt)} (${s.state.daysLeft} T.)` : 'unbegrenzt'}</span></span>;
  if (s.state.expired) return <span className="text-xs text-danger">abgelaufen {date(s.state.expiresAt)}</span>;
  return <span className="text-xs text-muted">kein Premium</span>;
}

function Servers({ data }: { data: Overview }) {
  const qc = useQueryClient();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'premium' | 'none' | 'soon'>('all');
  const [search, setSearch] = useState('');
  const [action, setAction] = useState<'grant' | 'extend' | 'revoke'>('grant');
  const [tier, setTier] = useState<PremiumTier | ''>('premium');
  const [days, setDays] = useState<string>('30');
  const [note, setNote] = useState('');
  const rows = useMemo(() => data.servers.filter((s) => {
    if (search && !`${s.name} ${s.guildId}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'premium') return s.state.active;
    if (filter === 'none') return !s.state.active;
    if (filter === 'soon') return s.soon;
    return true;
  }), [data.servers, filter, search]);
  const run = useMutation({
    mutationFn: () => api<{ results: { guildId: string; ok: boolean; message?: string }[] }>('/owner/premium/servers', { method: 'PUT', body: { guildIds: [...sel], action, tier: tier || undefined, days: days === 'unbegrenzt' ? null : Number(days), note: note.trim() || null } }),
    onSuccess: () => { setSel(new Set()); setNote(''); void qc.invalidateQueries({ queryKey: KEY }); },
  });
  const failed = run.data?.results.filter((r) => !r.ok) ?? [];
  const allSel = rows.length > 0 && rows.every((r) => sel.has(r.guildId));
  const toggle = (id: string) => setSel((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const submit = async () => {
    if (action === 'revoke' && !(await confirmDialog(`Premium für ${sel.size} Server entziehen?`, { title: 'Premium entziehen', confirmLabel: 'Entziehen', danger: true }))) return;
    run.mutate();
  };
  const name = (id: string) => data.servers.find((s) => s.guildId === id)?.name ?? id;
  return (
    <Card title={<span className="inline-flex items-center gap-2"><Gem size={16} aria-hidden />Server</span>}>
      <div className="mb-3 flex flex-wrap gap-2">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Server suchen …" className="max-w-xs" aria-label="Server suchen" />
        <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="w-auto" aria-label="Filter">
          <option value="all">Alle ({data.servers.length})</option>
          <option value="premium">Mit Premium</option>
          <option value="none">Ohne Premium</option>
          <option value="soon">Läuft bald ab</option>
        </Select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs text-muted">
            <tr><th className="w-8 py-1.5"><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? new Set() : new Set(rows.map((r) => r.guildId)))} aria-label="Alle wählen" /></th><th>Server</th><th>Premium</th><th>Mitglieder</th><th>Module aus</th><th>Notiz</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((s) => (
              <tr key={s.guildId} className={sel.has(s.guildId) ? 'bg-warning/5' : ''}>
                <td className="py-2"><input type="checkbox" checked={sel.has(s.guildId)} onChange={() => toggle(s.guildId)} aria-label={`${s.name} wählen`} /></td>
                <td><p className="font-medium">{s.name}</p><p className="font-mono text-[11px] text-muted">{s.guildId}{!s.registered && ' · nicht registriert'}{s.status === 'DISABLED' && ' · deaktiviert'}</p></td>
                <td><StateBadge s={s} />{s.locked.length > 0 && <p className="mt-0.5 text-[11px] text-muted"><Lock size={10} aria-hidden className="mr-0.5 inline" />{s.locked.length} gesperrt</p>}</td>
                <td>{s.members}</td>
                <td>{s.modulesOff.filter((m) => !s.locked.includes(m)).length || '—'}</td>
                <td className="max-w-[220px] truncate text-xs text-muted" title={s.grant?.note ?? ''}>{s.grant?.note ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <EmptyState text="Keine Server für diesen Filter." />}
      </div>
      <form className="mt-4 flex flex-wrap items-end gap-2 rounded-lg border border-line bg-panel-2 p-3" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <p className="w-full text-sm font-medium">{sel.size ? `${sel.size} Server gewählt` : 'Server oben anhaken'}</p>
        <label className="text-xs">Aktion<Select value={action} onChange={(e) => setAction(e.target.value as typeof action)} className="mt-1 w-auto"><option value="grant">Vergeben (neu setzen)</option><option value="extend">Verlängern</option><option value="revoke">Entziehen</option></Select></label>
        {action !== 'revoke' && <>
          <label className="text-xs">Stufe<Select value={tier} onChange={(e) => setTier(e.target.value as PremiumTier | '')} className="mt-1 w-auto">{action === 'extend' && <option value="">beibehalten</option>}<option value="premium">Premium</option><option value="premium_plus">Premium+</option></Select></label>
          <label className="text-xs">Dauer<Select value={days} onChange={(e) => setDays(e.target.value)} className="mt-1 w-auto">{DAY_CHOICES.map((d) => <option key={d} value={d}>{action === 'extend' ? '+ ' : ''}{premiumDaysLabel(d)}</option>)}<option value="unbegrenzt">unbegrenzt</option></Select></label>
        </>}
        <label className="min-w-[180px] flex-1 text-xs">Notiz (optional)<Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className="mt-1" placeholder="z. B. Partner, bezahlt bis …" /></label>
        <Button type="submit" variant={action === 'revoke' ? 'danger' : 'primary'} disabled={!sel.size || run.isPending || (action === 'grant' && !tier)}>Ausführen</Button>
      </form>
      {run.error && <ErrorState error={run.error} />}
      {run.isSuccess && <p className="mt-2 text-sm text-success">Erledigt{failed.length ? ` – nicht möglich bei: ${failed.map((f) => `${name(f.guildId)} (${f.message})`).join(', ')}` : '.'}</p>}
    </Card>
  );
}

function Modules({ data }: { data: Overview }) {
  const qc = useQueryClient();
  const [locked, setLocked] = useState<Record<string, PremiumTier>>(data.locked);
  useEffect(() => setLocked(data.locked), [data.locked]);
  const save = useMutation({ mutationFn: () => api('/owner/premium/modules', { method: 'PUT', body: { locked } }), onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }) });
  const dirty = JSON.stringify(locked) !== JSON.stringify(data.locked);
  const affected = data.servers.filter((s) => s.registered && Object.entries(locked).some(([, t]) => !s.state.active || (t === 'premium_plus' && s.state.tier !== 'premium_plus'))).length;
  return (
    <Card title={<span className="inline-flex items-center gap-2"><Lock size={16} aria-hidden />Premium-Module</span>}>
      <p className="mb-3 text-sm text-muted">Gesperrte Module sind auf Servern ohne passende Stufe ausgeschaltet (Dashboard, API und Bot-Befehle). Standard: alles frei.</p>
      <ul className="divide-y divide-line">
        {data.modules.map((m) => (
          <li key={m.key} className="flex items-center gap-3 py-2">
            <div className="min-w-0 flex-1"><p className="text-sm font-medium">{m.name}</p><p className="truncate text-xs text-muted">{m.description}</p></div>
            <Select value={locked[m.key] ?? ''} aria-label={`${m.name}: Stufe`} className="w-auto" onChange={(e) => setLocked((p) => { const n = { ...p }; if (e.target.value) n[m.key] = e.target.value as PremiumTier; else delete n[m.key]; return n; })}>
              <option value="">für alle</option><option value="premium">ab Premium</option><option value="premium_plus">nur Premium+</option>
            </Select>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button disabled={!dirty || save.isPending} onClick={async () => { if (Object.keys(locked).length && !(await confirmDialog(`Damit sind auf ${affected} Server(n) Module gesperrt, bis sie Premium haben.`, { title: 'Sperren speichern', confirmLabel: 'Speichern' }))) return; save.mutate(); }}><Save size={14} aria-hidden className="mr-1 inline" />Speichern</Button>
        {save.isSuccess && !dirty && <span className="text-sm text-success">Gespeichert – gilt nach spätestens 5 Sekunden.</span>}
      </div>
      {save.error && <ErrorState error={save.error} />}
    </Card>
  );
}

function Codes({ data }: { data: Overview }) {
  const qc = useQueryClient();
  const [tier, setTier] = useState<PremiumTier>('premium');
  const [days, setDays] = useState('30');
  const [count, setCount] = useState(1);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const create = useMutation({ mutationFn: () => api<{ codes: string[] }>('/owner/premium/codes', { method: 'POST', body: { tier, days: days === 'unbegrenzt' ? null : Number(days), count, note: note.trim() || null } }), onSuccess: () => { setNote(''); setCopied(false); void qc.invalidateQueries({ queryKey: KEY }); } });
  const del = useMutation({ mutationFn: (id: string) => api(`/owner/premium/codes/${id}`, { method: 'DELETE' }), onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }) });
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); setCopied(true); } catch { setCopied(false); } };
  return (
    <Card title={<span className="inline-flex items-center gap-2"><KeyRound size={16} aria-hidden />Premium-Codes</span>}>
      <p className="mb-3 text-sm text-muted">Server-Admins lösen Codes im Dashboard (<em>Server & Module</em>) oder mit <code>/premium code:</code> ein. Jeder Code geht einmal; höhere Stufe bleibt, Tage werden angehängt.</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); create.mutate(); }}>
        <label className="text-xs">Stufe<Select value={tier} onChange={(e) => setTier(e.target.value as PremiumTier)} className="mt-1 w-auto"><option value="premium">Premium</option><option value="premium_plus">Premium+</option></Select></label>
        <label className="text-xs">Dauer<Select value={days} onChange={(e) => setDays(e.target.value)} className="mt-1 w-auto">{DAY_CHOICES.map((d) => <option key={d} value={d}>{premiumDaysLabel(d)}</option>)}<option value="unbegrenzt">unbegrenzt</option></Select></label>
        <label className="text-xs">Anzahl<Input type="number" min={1} max={50} value={count} onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} className="mt-1 w-20" /></label>
        <label className="min-w-[140px] flex-1 text-xs">Notiz<Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className="mt-1" placeholder="z. B. Gewinnspiel" /></label>
        <Button type="submit" disabled={create.isPending}><Plus size={14} aria-hidden className="mr-1 inline" />Erzeugen</Button>
      </form>
      {create.error && <ErrorState error={create.error} />}
      {create.data && (
        <div className="mt-3 rounded-lg border border-warning/50 bg-warning/10 p-3">
          <p className="text-sm font-medium">Neue Codes – jetzt kopieren, sie werden nicht noch einmal angezeigt:</p>
          <pre className="mt-2 select-all whitespace-pre-wrap font-mono text-sm">{create.data.codes.join('\n')}</pre>
          <Button size="sm" variant="secondary" className="mt-2" onClick={() => void copy(create.data.codes.join('\n'))}>{copied ? <Check size={14} aria-hidden className="mr-1 inline" /> : <Copy size={14} aria-hidden className="mr-1 inline" />}{copied ? 'Kopiert' : 'Alle kopieren'}</Button>
        </div>
      )}
      <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto text-sm">
        {data.codes.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-2 py-2">
            <span className="font-mono text-xs">…{c.hint}</span>
            <Badge tone="warning">{PREMIUM_TIER_LABEL[c.tier]}</Badge>
            <span className="text-xs text-muted">{premiumDaysLabel(c.days)}</span>
            {c.note && <span className="text-xs text-muted">· {c.note}</span>}
            <span className="ml-auto text-xs">{c.usedAt ? <span className="text-success">eingelöst von {c.usedByName ?? '?'} am {new Date(c.usedAt).toLocaleDateString('de-DE')}</span> : <span className="text-muted">offen</span>}</span>
            {!c.usedAt && <Button size="sm" variant="ghost" aria-label={`Code …${c.hint} löschen`} disabled={del.isPending} onClick={() => del.mutate(c.id)}><Trash2 size={14} aria-hidden /></Button>}
          </li>
        ))}
        {!data.codes.length && <li className="py-2 text-sm text-muted">Noch keine Codes.</li>}
      </ul>
    </Card>
  );
}

function BannerCard() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['premium', 'banner'], queryFn: () => api<{ banner: Banner | null }>('/premium/banner') });
  const [text, setText] = useState('');
  const [level, setLevel] = useState<Banner['level']>('info');
  const [until, setUntil] = useState('');
  useEffect(() => { const b = q.data?.banner; if (b) { setText(b.text); setLevel(b.level); setUntil(b.until ? b.until.slice(0, 16) : ''); } }, [q.data]);
  const done = () => void qc.invalidateQueries({ queryKey: ['premium', 'banner'] });
  const save = useMutation({ mutationFn: () => api('/owner/banner', { method: 'PUT', body: { text: text.trim(), level, until: until ? new Date(until).toISOString() : null } }), onSuccess: done });
  const clear = useMutation({ mutationFn: () => api('/owner/banner', { method: 'DELETE' }), onSuccess: () => { setText(''); setUntil(''); done(); } });
  return (
    <Card title={<span className="inline-flex items-center gap-2"><Megaphone size={16} aria-hidden />Mitteilung an alle Dashboards</span>}>
      <p className="mb-3 text-sm text-muted">Erscheint oben in jedem Dashboard aller Server (z. B. Wartung, Neuerungen). Optional mit Enddatum.</p>
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <Input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="z. B. Heute 22 Uhr kurze Wartung (ca. 10 Minuten)" aria-label="Text" />
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs">Art<Select value={level} onChange={(e) => setLevel(e.target.value as Banner['level'])} className="mt-1 w-auto"><option value="info">Info</option><option value="warning">Warnung</option><option value="danger">Störung</option></Select></label>
          <label className="text-xs">Bis (optional)<Input type="datetime-local" value={until} onChange={(e) => setUntil(e.target.value)} className="mt-1 w-auto" /></label>
          <Button type="submit" disabled={!text.trim() || save.isPending}>Anzeigen</Button>
          {q.data?.banner && <Button type="button" variant="secondary" disabled={clear.isPending} onClick={() => clear.mutate()}>Entfernen</Button>}
        </div>
      </form>
      {q.data?.banner ? <p className="mt-2 text-sm text-success">Wird gerade angezeigt.</p> : <p className="mt-2 text-sm text-muted">Gerade keine Mitteilung aktiv.</p>}
      {(save.error || clear.error) && <ErrorState error={save.error ?? clear.error} />}
    </Card>
  );
}

function TrialCard({ data }: { data: Overview }) {
  const qc = useQueryClient();
  const [days, setDays] = useState(data.trial.days);
  const [tier, setTier] = useState<PremiumTier>(data.trial.tier);
  const [remind, setRemind] = useState(data.remind);
  useEffect(() => { setDays(data.trial.days); setTier(data.trial.tier); setRemind(data.remind); }, [data.trial, data.remind]);
  const save = useMutation({ mutationFn: () => api('/owner/premium/settings', { method: 'PUT', body: { trial: { days, tier }, remind } }), onSuccess: () => void qc.invalidateQueries({ queryKey: KEY }) });
  const check = useMutation({ mutationFn: () => api<{ sent: string[] }>('/owner/premium/remind', { method: 'POST' }) });
  const dirty = days !== data.trial.days || tier !== data.trial.tier || remind !== data.remind;
  return (
    <Card title={<span className="inline-flex items-center gap-2"><BellRing size={16} aria-hidden />Testphase & Erinnerungen</span>}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <p className="text-sm text-muted">Server-Admins können eine kostenlose Testphase <strong>einmal je Server</strong> selbst starten (Server & Module oder <code>/premium testphase:True</code>). 0 Tage = keine Testphase. Bisher genutzt: {data.trialsUsed}.</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs">Dauer (Tage)<Input type="number" min={0} max={90} value={days} onChange={(e) => setDays(Math.max(0, Math.min(90, Number(e.target.value) || 0)))} className="mt-1 w-24" /></label>
          <label className="text-xs">Stufe<Select value={tier} onChange={(e) => setTier(e.target.value as PremiumTier)} className="mt-1 w-auto"><option value="premium">Premium</option><option value="premium_plus">Premium+</option></Select></label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={remind} onChange={(e) => setRemind(e.target.checked)} />Direktnachricht an mich, wenn Premium in 7 Tagen bzw. 1 Tag abläuft und wenn es abgelaufen ist (stündlich geprüft, je Stufe einmal)</label>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={!dirty || save.isPending}><Save size={14} aria-hidden className="mr-1 inline" />Speichern</Button>
          <Button type="button" variant="secondary" disabled={check.isPending || !data.remind} onClick={() => check.mutate()}>Jetzt prüfen</Button>
          {check.data && <span className="text-sm text-muted">{check.data.sent.length ? `${check.data.sent.length} Erinnerung(en) gesendet.` : 'Nichts fällig.'}</span>}
        </div>
      </form>
      {(save.error || check.error) && <ErrorState error={save.error ?? check.error} />}
    </Card>
  );
}
