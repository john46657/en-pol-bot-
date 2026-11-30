import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Hash, Send as SendIcon, XCircle } from 'lucide-react';
import { api } from '../../lib/api';
import { Button, Card, ErrorState, Field, Input, SkeletonRows, Textarea } from '../../components/ui';
import type { OwnerGuild } from './types';

interface Result { sent: number; failed: number; results: { channelId: string; name: string; ok: boolean; error?: string }[] }
const PRESETS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#64748b'];
const toInt = (hex: string) => parseInt(hex.replace('#', ''), 16);

/** Owner-Bereich → Senden: Nachricht/Embed als Bot in einen oder mehrere Kanäle (auch über Server hinweg). */
export function OwnerSend() {
  const ch = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[] }>('/owner/channels') });
  const [picked, setPicked] = useState<string[]>([]);
  const [filter, setFilter] = useState('');
  const [content, setContent] = useState('');
  const [useEmbed, setUseEmbed] = useState(true);
  const [e, setE] = useState({ title: '', description: '', url: '', color: '#3b82f6', image: '', thumbnail: '', footer: '', author: '', timestamp: false });
  const [everyone, setEveryone] = useState(false);
  const send = useMutation({
    mutationFn: () => api<Result>('/owner/broadcast', { method: 'POST', body: {
      channelIds: picked, content: content || undefined, allowEveryone: everyone || undefined,
      embed: useEmbed ? { title: e.title || undefined, description: e.description || undefined, url: e.url || undefined, color: toInt(e.color), image: e.image || undefined, thumbnail: e.thumbnail || undefined, footer: e.footer || undefined, author: e.author || undefined, timestamp: e.timestamp || undefined } : null,
    } }),
  });
  const f = filter.trim().toLowerCase();
  const groups = useMemo(() => (ch.data?.guilds ?? []).map((g) => ({ g, channels: g.channels.filter((c) => c.kind === 'text' && c.canView !== false && (!f || c.name.toLowerCase().includes(f) || g.name.toLowerCase().includes(f))) })).filter((x) => x.channels.length), [ch.data, f]);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 25 ? p : [...p, id]));
  const hasEmbed = useEmbed && (e.title || e.description || e.image);
  const pings = /@(everyone|here)\b/.test(content);
  const ready = picked.length > 0 && (content.trim() || hasEmbed);
  return (
    <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)_minmax(0,1fr)]">
      <Card title={`Kanäle (${picked.length}/25)`}>
        <Input value={filter} onChange={(ev) => setFilter(ev.target.value)} placeholder="Kanal oder Server …" aria-label="Kanäle filtern" className="mb-2" />
        {ch.isLoading && <SkeletonRows />}
        <div className="max-h-[60vh] space-y-3 overflow-y-auto">
          {groups.map(({ g, channels }) => (
            <fieldset key={g.id}>
              <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{g.name}</legend>
              {channels.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-panel-2">
                  <input type="checkbox" checked={picked.includes(c.id)} onChange={() => toggle(c.id)} disabled={!picked.includes(c.id) && picked.length >= 25} />
                  <Hash size={13} aria-hidden className="text-muted" /><span className="truncate">{c.name}</span>{c.parentName && <span className="ml-auto truncate text-[11px] text-muted">{c.parentName}</span>}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        {picked.length > 0 && <Button size="sm" variant="ghost" className="mt-2" onClick={() => setPicked([])}>Auswahl leeren</Button>}
      </Card>

      <Card title="Nachricht">
        <form className="space-y-3" onSubmit={(ev) => { ev.preventDefault(); if (ready) send.mutate(); }}>
          <Field label="Text über dem Embed (optional)">{(id) => <Textarea id={id} rows={2} maxLength={2000} value={content} onChange={(ev) => setContent(ev.target.value)} />}</Field>
          {pings && <label className="flex items-center gap-2 text-sm text-warning"><input type="checkbox" checked={everyone} onChange={(ev) => setEveryone(ev.target.checked)} />@everyone/@here wirklich pingen</label>}
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={useEmbed} onChange={(ev) => setUseEmbed(ev.target.checked)} />Embed anhängen</label>
          {useEmbed && <div className="space-y-3 rounded-md border border-line p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Titel">{(id) => <Input id={id} maxLength={256} value={e.title} onChange={(ev) => setE({ ...e, title: ev.target.value })} />}</Field>
              <Field label="Autor-Zeile">{(id) => <Input id={id} maxLength={256} value={e.author} onChange={(ev) => setE({ ...e, author: ev.target.value })} />}</Field>
            </div>
            <Field label="Beschreibung (Markdown)">{(id) => <Textarea id={id} rows={5} maxLength={4000} value={e.description} onChange={(ev) => setE({ ...e, description: ev.target.value })} />}</Field>
            <div>
              <p className="mb-1 text-sm font-medium">Farbe</p>
              <div className="flex flex-wrap items-center gap-2">
                {PRESETS.map((c) => <button key={c} type="button" onClick={() => setE({ ...e, color: c })} aria-label={`Farbe ${c}`} aria-pressed={e.color === c} className={`size-7 rounded-full border-2 ${e.color === c ? 'border-fg' : 'border-transparent'}`} style={{ background: c }} />)}
                <input type="color" value={e.color} onChange={(ev) => setE({ ...e, color: ev.target.value })} aria-label="Eigene Farbe" className="h-7 w-10 cursor-pointer rounded border border-line bg-transparent" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Bild (https-Link)">{(id) => <Input id={id} value={e.image} onChange={(ev) => setE({ ...e, image: ev.target.value })} placeholder="https://…" />}</Field>
              <Field label="Vorschaubild rechts">{(id) => <Input id={id} value={e.thumbnail} onChange={(ev) => setE({ ...e, thumbnail: ev.target.value })} placeholder="https://…" />}</Field>
              <Field label="Link des Titels">{(id) => <Input id={id} value={e.url} onChange={(ev) => setE({ ...e, url: ev.target.value })} placeholder="https://…" />}</Field>
              <Field label="Fußzeile">{(id) => <Input id={id} maxLength={2048} value={e.footer} onChange={(ev) => setE({ ...e, footer: ev.target.value })} />}</Field>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={e.timestamp} onChange={(ev) => setE({ ...e, timestamp: ev.target.checked })} />Zeitstempel</label>
          </div>}
          <Button type="submit" disabled={!ready || send.isPending}><SendIcon size={14} aria-hidden className="mr-1 inline" />{send.isPending ? 'Wird gesendet …' : `In ${picked.length || '–'} Kanal${picked.length === 1 ? '' : 'e'} senden`}</Button>
          {send.error && <ErrorState error={send.error} />}
          {send.data && (
            <div className="space-y-1 rounded-md border border-line p-3 text-sm">
              <p className="font-medium">{send.data.sent} gesendet{send.data.failed ? `, ${send.data.failed} fehlgeschlagen` : ''}</p>
              {send.data.results.map((r) => <p key={r.channelId} className="flex items-start gap-1.5">{r.ok ? <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-success" /> : <XCircle size={14} aria-hidden className="mt-0.5 shrink-0 text-danger" />}<span>#{r.name}{r.error && <span className="text-muted"> – {r.error}</span>}</span></p>)}
            </div>
          )}
        </form>
      </Card>

      <Card title="Vorschau">
        <div className="rounded-md bg-panel-2 p-3 text-sm">
          <p className="mb-1 flex items-center gap-2"><span className="font-semibold">Bot</span><span className="rounded bg-primary/20 px-1 text-[10px] font-semibold uppercase text-primary">Bot</span><span className="text-xs text-muted">heute</span></p>
          {content && <p className="whitespace-pre-wrap break-words">{content}</p>}
          {hasEmbed ? (
            <div className="mt-1 flex max-w-md gap-3 rounded border-l-4 bg-panel p-3" style={{ borderLeftColor: e.color }}>
              <div className="min-w-0 flex-1">
                {e.author && <p className="text-xs font-semibold">{e.author}</p>}
                {e.title && <p className={`font-semibold ${e.url ? 'text-primary' : ''}`}>{e.title}</p>}
                {e.description && <p className="mt-1 whitespace-pre-wrap break-words text-muted">{e.description}</p>}
                {e.image && <img src={e.image} alt="" className="mt-2 max-h-48 rounded" />}
                {(e.footer || e.timestamp) && <p className="mt-2 text-[11px] text-muted">{[e.footer, e.timestamp && 'heute'].filter(Boolean).join(' · ')}</p>}
              </div>
              {e.thumbnail && <img src={e.thumbnail} alt="" className="size-16 shrink-0 rounded object-cover" />}
            </div>
          ) : !content && <p className="italic text-muted">Noch leer.</p>}
        </div>
      </Card>
    </div>
  );
}
