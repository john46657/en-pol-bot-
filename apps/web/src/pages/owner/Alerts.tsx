import { useEffect, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, Plus, Save, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { useMarkAlertsSeen } from '../../lib/owner';
import { Button, Card, EmptyState, ErrorState, Input, SkeletonRows } from '../../components/ui';
import type { FeedMessage } from './types';

interface Settings { keywords: string[]; mentions: boolean; dm: boolean; ignoreBots: boolean }
interface Alert { seq: number; at: string; reason: string; message: Omit<FeedMessage, 'seq'> }

/** Owner-Bereich → Alarme: Stichwörter, bei denen du benachrichtigt wirst (hier + per Direktnachricht). */
export function OwnerAlerts() {
  const qc = useQueryClient();
  const markSeen = useMarkAlertsSeen();
  const list = useQuery({ queryKey: ['owner', 'alerts', 'list'], queryFn: () => api<{ alerts: Alert[]; lastSeq: number }>('/owner/alerts'), refetchInterval: 5_000 });
  useEffect(() => { if (list.data) markSeen(list.data.lastSeq); }, [list.data, markSeen]);
  const clear = useMutation({ mutationFn: () => api('/owner/alerts', { method: 'DELETE' }), onSuccess: () => void qc.invalidateQueries({ queryKey: ['owner', 'alerts'] }) });
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <SettingsCard />
      <Card title={<span className="inline-flex items-center gap-2"><Bell size={16} aria-hidden />Treffer</span>} actions={list.data?.alerts.length ? <Button size="sm" variant="ghost" onClick={() => clear.mutate()}><Trash2 size={14} aria-hidden className="mr-1 inline" />Liste leeren</Button> : undefined}>
        {list.isLoading && <SkeletonRows />}
        {list.error && <ErrorState error={list.error} />}
        {list.data && !list.data.alerts.length && <EmptyState text="Noch keine Treffer." hint="Sobald irgendwo eines deiner Stichwörter fällt oder dich jemand erwähnt, steht es hier. Treffer bleiben bis zum nächsten Neustart der API." />}
        <ol className="divide-y divide-line">
          {list.data?.alerts.map((a) => (
            <li key={a.seq} className="py-2.5">
              <p className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted">
                <span className="rounded bg-warning/15 px-1.5 py-0.5 font-semibold text-warning">{a.reason}</span>
                <span className="font-medium text-fg">{a.message.authorName}</span>
                <Link to={`/owner/channels?guild=${a.message.guildId}&channel=${a.message.channelId}`} className="text-primary hover:underline">#{a.message.channelName}</Link>
                <span>{a.message.guildName}</span>
                <time className="ml-auto" dateTime={a.at}>{new Date(a.at).toLocaleString('de-DE')}</time>
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm">{a.message.content || <span className="italic text-muted">(kein Text)</span>}</p>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

function SettingsCard() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['owner', 'alerts', 'settings'], queryFn: () => api<Settings>('/owner/alerts/settings') });
  const [s, setS] = useState<Settings | null>(null);
  const [word, setWord] = useState('');
  useEffect(() => { if (q.data && !s) setS(q.data); }, [q.data, s]);
  const save = useMutation({ mutationFn: (v: Settings) => api<Settings>('/owner/alerts/settings', { method: 'PUT', body: v }), onSuccess: (v) => { setS(v); void qc.invalidateQueries({ queryKey: ['owner', 'alerts', 'settings'] }); } });
  if (!s) return <Card title="Einstellungen">{q.error ? <ErrorState error={q.error} /> : <SkeletonRows rows={4} />}</Card>;
  const add = () => { const w = word.trim(); if (w.length >= 2 && !s.keywords.includes(w)) setS({ ...s, keywords: [...s.keywords, w] }); setWord(''); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); } };
  const dirty = JSON.stringify(s) !== JSON.stringify(q.data);
  return (
    <Card title="Einstellungen">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(s); }}>
        <div>
          <label htmlFor="kw" className="mb-1 block text-sm font-medium">Stichwörter</label>
          <div className="flex gap-2"><Input id="kw" value={word} maxLength={50} onChange={(e) => setWord(e.target.value)} onKeyDown={onKey} placeholder="z. B. Hack, dein Name, Raid*" /><Button type="button" variant="secondary" onClick={add} aria-label="Stichwort hinzufügen"><Plus size={16} aria-hidden /></Button></div>
          <p className="mt-1 text-xs text-muted">Ganze Wörter, Groß-/Kleinschreibung egal. Mit * am Ende zählt auch der Wortanfang („Raid*“ findet „Raids“).</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {s.keywords.map((k) => <span key={k} className="inline-flex items-center gap-1 rounded-full border border-line bg-panel-2 py-0.5 pl-2.5 pr-1 text-sm">{k}<button type="button" onClick={() => setS({ ...s, keywords: s.keywords.filter((x) => x !== k) })} aria-label={`${k} entfernen`} className="rounded-full p-0.5 hover:bg-panel"><X size={12} aria-hidden /></button></span>)}
            {!s.keywords.length && <span className="text-sm text-muted">Noch keine.</span>}
          </div>
        </div>
        <fieldset className="space-y-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={s.mentions} onChange={(e) => setS({ ...s, mentions: e.target.checked })} />Auch melden, wenn dich jemand erwähnt (@du)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={s.dm} onChange={(e) => setS({ ...s, dm: e.target.checked })} />Zusätzlich als Direktnachricht vom Bot (höchstens 6 pro Minute)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={s.ignoreBots} onChange={(e) => setS({ ...s, ignoreBots: e.target.checked })} />Nachrichten von Bots ignorieren</label>
        </fieldset>
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={save.isPending || !dirty}><Save size={14} aria-hidden className="mr-1 inline" />Speichern</Button>
          {save.isSuccess && !dirty && <span className="text-sm text-success">Gespeichert.</span>}
        </div>
        {save.error && <ErrorState error={save.error} />}
        <p className="text-xs text-muted">Geprüft werden neue Nachrichten, die der Bot meldet (wie im Live-Feed). Deine eigenen Nachrichten lösen nie einen Alarm aus.</p>
      </form>
    </Card>
  );
}
