import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, Bot, EyeOff, FileSearch, Hash, MessagesSquare, Paperclip, Pause, Pencil, Pin, PinOff, Play, RefreshCw, Reply, Search, Send, SmilePlus, Trash2, Volume2, X } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, confirmDialog, EmptyState, ErrorState, Input, SkeletonRows, Textarea } from '../../components/ui';
import type { OwnerChannel, OwnerGuild } from './types';
import { SearchPanel } from './SearchPanel';

interface OwnerMessage {
  id: string; channelId: string; content: string; createdAt: string; editedAt: string | null; pinned: boolean; system: boolean;
  author: { id: string; name: string; username: string; avatar: string | null; bot: boolean };
  attachments: { id: string; name: string; url: string; contentType: string | null; size: number }[];
  embeds: { title: string | null; description: string | null; url: string | null; color: number | null; image: string | null }[];
  stickers: string[];
  replyTo: { id: string; author: string; content: string } | null;
  reactions?: { emoji: string; label: string; count: number; me: boolean }[];
}
interface MessagesRes { guildId: string; channel: OwnerChannel; messages: OwnerMessage[]; contentHidden: boolean; botId?: string | null }
const QUICK_EMOJI = ['👍', '✅', '❌', '❤️', '😂', '👀', '🎉', '⚠️'];

const REFRESH_MS = 5_000;
const time = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
};
export const ChannelIcon = ({ kind }: { kind: OwnerChannel['kind'] }) => (kind === 'voice' ? <Volume2 size={14} aria-hidden /> : kind === 'thread' ? <MessagesSquare size={14} aria-hidden /> : <Hash size={14} aria-hidden />);

/** Owner-Bereich → Kanäle: alle Kanäle aller Bot-Server, Nachrichten live (alle 5 Sekunden), als Bot schreiben. */
export function OwnerChannels() {
  const ch = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[]; botReady: boolean }>('/owner/channels'), refetchInterval: 60_000 });
  const guilds = ch.data?.guilds ?? [];
  // ?guild=…&channel=… (Sprung aus dem Live-Feed)
  const [params, setParams] = useSearchParams();
  const guildId = params.get('guild') ?? '';
  const channelId = params.get('channel') ?? '';
  const pick = (g: string, c = '') => setParams(c ? { guild: g, channel: c } : { guild: g }, { replace: true });
  const [filter, setFilter] = useState('');
  const guild = guilds.find((g) => g.id === guildId) ?? guilds[0];

  const grouped = useMemo(() => {
    if (!guild) return [];
    const f = filter.trim().toLowerCase();
    const list = guild.channels.filter((c) => !f || c.name.toLowerCase().includes(f) || (c.parentName ?? '').toLowerCase().includes(f));
    const top = list.filter((c) => c.kind !== 'thread');
    const threads = list.filter((c) => c.kind === 'thread');
    const groups = new Map<string, { name: string; items: OwnerChannel[] }>();
    for (const c of [...top].sort((a, b) => (a.kind === b.kind ? a.position - b.position : a.kind === 'text' ? -1 : 1))) {
      const key = c.parentId ?? '';
      if (!groups.has(key)) groups.set(key, { name: c.parentName ?? 'Ohne Kategorie', items: [] });
      groups.get(key)!.items.push(c);
      for (const t of threads.filter((t) => t.parentId === c.id)) groups.get(key)!.items.push(t);
    }
    const orphan = threads.filter((t) => !top.some((c) => c.id === t.parentId));
    if (orphan.length) groups.set('__threads', { name: 'Threads', items: orphan });
    return [...groups.values()].sort((a, b) => (a.name === 'Ohne Kategorie' ? -1 : b.name === 'Ohne Kategorie' ? 1 : 0));
  }, [guild, filter]);

  return (
    <div className="space-y-4">
      {ch.isLoading && <SkeletonRows rows={6} />}
      {ch.error && <ErrorState error={ch.error} onRetry={() => void ch.refetch()} />}
      {ch.data && !ch.data.botReady && <div className="card border border-warning/40 p-3 text-sm text-warning">DISCORD_TOKEN ist in der API nicht gesetzt – die Kanalliste ist sichtbar, Nachrichten können aber nicht gelesen werden.</div>}
      {ch.data && !guilds.length && <EmptyState text="Noch keine Server gemeldet." hint="Der Bot meldet seine Server und Kanäle nach dem Start – ist er online?" />}
      {guild && (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="card flex max-h-[75vh] flex-col overflow-hidden p-0">
            <div className="space-y-2 border-b border-line p-3">
              {guilds.length > 1 && (
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Server">
                  {guilds.map((g) => (
                    <button key={g.id} type="button" role="tab" aria-selected={g.id === guild.id} title={g.name} onClick={() => pick(g.id)}
                      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${g.id === guild.id ? 'border-primary bg-primary/10 font-medium' : 'border-line hover:bg-panel-2'}`}>
                      {g.icon ? <img src={g.icon} alt="" className="size-4 rounded-full" /> : null}<span className="max-w-[9rem] truncate">{g.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {guilds.length === 1 && <p className="flex items-center gap-2 text-sm font-medium">{guild.icon && <img src={guild.icon} alt="" className="size-5 rounded-full" />}{guild.name}</p>}
              <div className="relative"><Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" /><Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Kanal suchen …" aria-label="Kanal suchen" className="pl-8" /></div>
              <p className="text-xs text-muted">{guild.channels.length} Kanäle</p>
            </div>
            <nav className="flex-1 overflow-y-auto p-2" aria-label="Kanäle">
              {grouped.map((g) => (
                <div key={g.name} className="mb-2">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{g.name}</p>
                  {g.items.map((c) => (
                    <button key={c.id} type="button" onClick={() => pick(guild.id, c.id)} aria-current={c.id === channelId ? 'page' : undefined}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${c.kind === 'thread' ? 'pl-6' : ''} ${c.id === channelId ? 'bg-primary/15 font-medium text-fg' : 'text-muted hover:bg-panel-2 hover:text-fg'}`}>
                      <ChannelIcon kind={c.kind} /><span className="min-w-0 flex-1 truncate">{c.name}</span>
                      {c.canView === false && <EyeOff size={12} aria-label="Bot hat keinen Zugriff" className="shrink-0 text-warning" />}
                    </button>
                  ))}
                </div>
              ))}
              {!grouped.length && <p className="p-2 text-sm text-muted">Kein Kanal gefunden.</p>}
            </nav>
          </aside>
          <section className="min-w-0">
            {channelId ? <ChannelView key={channelId} channelId={channelId} channel={guild.channels.find((c) => c.id === channelId)} /> : <div className="card p-6"><EmptyState text="Kanal auswählen" hint="Links einen Kanal anklicken – die Nachrichten erscheinen hier und aktualisieren sich automatisch." /></div>}
          </section>
        </div>
      )}
    </div>
  );
}

function ChannelView({ channelId, channel }: { channelId: string; channel?: OwnerChannel }) {
  const [live, setLive] = useState(true);
  const [replyTo, setReplyTo] = useState<OwnerMessage | null>(null);
  const [searching, setSearching] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = useState(true);
  // Ältere Seiten über „before“; die neueste Seite wird automatisch neu geladen
  const q = useInfiniteQuery({
    queryKey: ['owner', 'messages', channelId],
    queryFn: ({ pageParam }) => api<MessagesRes>(`/owner/channels/${channelId}/messages`, { query: { limit: 50, before: pageParam || undefined } }),
    initialPageParam: '',
    getNextPageParam: (last) => (last.messages.length >= 50 ? last.messages[0]!.id : undefined),
    refetchInterval: live ? REFRESH_MS : false,
  });
  const pages = q.data?.pages ?? [];
  const messages = useMemo(() => {
    const seen = new Map<string, OwnerMessage>();
    for (const p of [...pages].reverse()) for (const m of p.messages) seen.set(m.id, m);
    return [...seen.values()].sort((a, b) => (BigInt(a.id) < BigInt(b.id) ? -1 : 1));
  }, [pages]);
  const lastId = messages.at(-1)?.id;
  useEffect(() => { if (atBottom && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight; }, [lastId, atBottom]);
  const onScroll = () => { const el = scroller.current; if (el) setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 60); };
  const contentHidden = pages[0]?.contentHidden;

  return (
    <div className="card flex max-h-[75vh] min-h-[50vh] flex-col overflow-hidden p-0">
      <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
        <ChannelIcon kind={channel?.kind ?? 'text'} />
        <h2 className="font-semibold">{channel?.name ?? channelId}</h2>
        {channel?.parentName && <span className="text-xs text-muted">in {channel.parentName}</span>}
        <div className="ml-auto flex items-center gap-2">
          {live ? <Badge tone="success">Live · {REFRESH_MS / 1000} s</Badge> : <Badge>Pausiert</Badge>}
          <Button size="sm" variant="secondary" onClick={() => setLive(!live)} aria-label={live ? 'Live-Aktualisierung pausieren' : 'Live-Aktualisierung fortsetzen'}>{live ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}</Button>
          <Button size="sm" variant="secondary" onClick={() => setSearching(true)} title="Verlauf durchsuchen und aufräumen"><FileSearch size={14} aria-hidden className="mr-1 inline" />Durchsuchen</Button>
          <Button size="sm" variant="secondary" disabled={q.isFetching} onClick={() => void q.refetch()} aria-label="Neu laden"><RefreshCw size={14} aria-hidden className={q.isFetching ? 'animate-spin' : ''} /></Button>
        </div>
      </header>
      {contentHidden && <p className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-xs text-warning">Nachrichteninhalte kommen leer an: Im Discord Developer Portal beim Bot den „Message Content Intent“ einschalten.</p>}
      <div ref={scroller} onScroll={onScroll} className="relative flex-1 overflow-y-auto px-4 py-3">
        {q.isLoading && <SkeletonRows rows={8} />}
        {q.error && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
        {q.hasNextPage && <div className="mb-3 text-center"><Button size="sm" variant="ghost" disabled={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()}>{q.isFetchingNextPage ? 'Lädt …' : 'Ältere Nachrichten laden'}</Button></div>}
        {q.data && !messages.length && <EmptyState text="Hier wurde noch nichts geschrieben." />}
        <ol className="space-y-3">
          {messages.map((m, i) => {
            const prev = messages[i - 1];
            const compact = !!prev && prev.author.id === m.author.id && !m.replyTo && new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() < 5 * 60_000;
            return <MessageRow key={m.id} m={m} compact={compact} channelId={channelId} isOwnBot={!!pages[0]?.botId && m.author.id === pages[0].botId} onReply={() => setReplyTo(m)} onChanged={() => void q.refetch()} />;
          })}
        </ol>
      </div>
      {!atBottom && <div className="border-t border-line p-2 text-center"><Button size="sm" variant="ghost" onClick={() => { const el = scroller.current; if (el) el.scrollTop = el.scrollHeight; setAtBottom(true); }}><ArrowDown size={14} aria-hidden className="mr-1 inline" />Zu den neuesten</Button></div>}
      {searching && <SearchPanel channelId={channelId} channelName={channel?.name ?? channelId} onClose={() => setSearching(false)} onDeleted={() => void q.refetch()} />}
      {<Composer channelId={channelId} channelName={channel?.name ?? ''} replyTo={replyTo} onClearReply={() => setReplyTo(null)} onSent={() => { setReplyTo(null); setAtBottom(true); void q.refetch(); }} />}
    </div>
  );
}

/** Als Bot schreiben (Enter = senden, Umschalt+Enter = neue Zeile). */
function Composer({ channelId, channelName, replyTo, onClearReply, onSent }: { channelId: string; channelName: string; replyTo: OwnerMessage | null; onClearReply: () => void; onSent: () => void }) {
  const [text, setText] = useState('');
  const [everyone, setEveryone] = useState(false);
  const qc = useQueryClient();
  const send = useMutation({
    mutationFn: () => api(`/owner/channels/${channelId}/messages`, { method: 'POST', body: { content: text, replyTo: replyTo?.id, allowEveryone: everyone || undefined } }),
    onSuccess: () => { setText(''); setEveryone(false); onSent(); void qc.invalidateQueries({ queryKey: ['owner', 'messages', channelId] }); },
  });
  const submit = (e?: FormEvent) => { e?.preventDefault(); if (text.trim() && !send.isPending) send.mutate(); };
  const mentionsEveryone = /@(everyone|here)\b/.test(text);
  return (
    <form onSubmit={submit} className="space-y-2 border-t border-line p-3">
      {replyTo && <p className="flex items-center gap-2 text-xs text-muted"><Reply size={12} aria-hidden />Antwort an <span className="font-medium text-fg">{replyTo.author.name}</span><span className="min-w-0 flex-1 truncate">{replyTo.content}</span><button type="button" onClick={onClearReply} aria-label="Antwort abbrechen" className="rounded p-0.5 hover:bg-panel-2"><X size={12} aria-hidden /></button></p>}
      <div className="flex items-end gap-2">
        <Textarea rows={2} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder={`Als Bot in #${channelName} schreiben …`} aria-label="Nachricht als Bot"
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }} className="min-h-[2.75rem] flex-1 resize-y" />
        <Button type="submit" disabled={!text.trim() || send.isPending} aria-label="Senden"><Send size={16} aria-hidden /></Button>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
        <span>{text.length}/2000 · Enter senden, Umschalt+Enter neue Zeile</span>
        {mentionsEveryone && <label className="inline-flex items-center gap-1.5 text-warning"><input type="checkbox" checked={everyone} onChange={(e) => setEveryone(e.target.checked)} />@everyone/@here wirklich pingen</label>}
      </div>
      {send.error && <ErrorState error={send.error} />}
    </form>
  );
}

function MessageRow({ m, compact, channelId, isOwnBot, onReply, onChanged }: { m: OwnerMessage; compact: boolean; channelId: string; isOwnBot: boolean; onReply: () => void; onChanged: () => void }) {
  const [picker, setPicker] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const base = `/owner/channels/${channelId}/messages/${m.id}`;
  const act = useMutation({ mutationFn: (f: () => Promise<unknown>) => f(), onSuccess: () => { setPicker(false); setEditing(null); onChanged(); } });
  const react = (emoji: string, add: boolean) => act.mutate(() => api(`${base}/reactions`, { method: 'PUT', body: { emoji, add } }));
  const btn = 'rounded p-1 text-muted hover:bg-panel-2 hover:text-fg';
  return (
    <li className={`group relative flex gap-3 rounded px-1 hover:bg-panel-2/50 ${compact ? '-mt-2' : ''}`}>
      {/* Aktionen beim Darüberfahren (auch per Tastatur erreichbar) */}
      <div className="absolute right-1 top-0 z-10 hidden items-center gap-0.5 rounded border border-line bg-panel p-0.5 shadow-sm focus-within:flex group-hover:flex">
        <button type="button" onClick={onReply} title="Antworten" aria-label={`${m.author.name} antworten`} className={btn}><Reply size={14} aria-hidden /></button>
        <button type="button" onClick={() => setPicker(!picker)} title="Reagieren" aria-label="Reagieren" aria-expanded={picker} className={btn}><SmilePlus size={14} aria-hidden /></button>
        <button type="button" onClick={() => act.mutate(() => api(`${base}/pin`, { method: 'PUT', body: { pinned: !m.pinned } }))} title={m.pinned ? 'Lösen' : 'Anpinnen'} aria-label={m.pinned ? 'Lösen' : 'Anpinnen'} className={btn}>{m.pinned ? <PinOff size={14} aria-hidden /> : <Pin size={14} aria-hidden />}</button>
        {isOwnBot && <button type="button" onClick={() => setEditing(m.content)} title="Bearbeiten" aria-label="Bearbeiten" className={btn}><Pencil size={14} aria-hidden /></button>}
        <button type="button" title="Löschen" aria-label="Nachricht löschen" className={`${btn} hover:text-danger`}
          onClick={() => void confirmDialog(<>Nachricht von <b>{m.author.name}</b> endgültig löschen?<br /><span className="text-muted">{m.content.slice(0, 200)}</span></>, { title: 'Nachricht löschen', confirmLabel: 'Löschen', danger: true }).then((ok) => ok && act.mutate(() => api(base, { method: 'DELETE' })))}><Trash2 size={14} aria-hidden /></button>
      </div>
      {picker && <div className="absolute right-1 top-8 z-20 flex gap-0.5 rounded border border-line bg-panel p-1 shadow-md" role="menu" aria-label="Emoji">
        {QUICK_EMOJI.map((e) => <button key={e} type="button" role="menuitem" onClick={() => react(e, true)} className="rounded px-1.5 py-0.5 text-lg hover:bg-panel-2">{e}</button>)}
      </div>}
      <div className="w-9 shrink-0">
        {!compact && (m.author.avatar ? <img src={m.author.avatar} alt="" className="size-9 rounded-full" /> : <div aria-hidden className="grid size-9 place-items-center rounded-full bg-panel-2 text-sm font-semibold">{m.author.name.slice(0, 1).toUpperCase()}</div>)}
      </div>
      <div className="min-w-0 flex-1">
        {m.replyTo && <p className="mb-0.5 flex items-center gap-1 truncate text-xs text-muted"><Reply size={12} aria-hidden className="shrink-0" /><span className="font-medium">{m.replyTo.author}</span><span className="truncate">{m.replyTo.content || '…'}</span></p>}
        {!compact && (
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-semibold" title={`@${m.author.username} · ${m.author.id}`}>{m.author.name}</span>
            {m.author.bot && <span className="inline-flex items-center gap-0.5 rounded bg-primary/20 px-1 text-[10px] font-semibold uppercase text-primary"><Bot size={10} aria-hidden />Bot</span>}
            <time dateTime={m.createdAt} className="text-xs text-muted">{time(m.createdAt)}</time>
            {m.pinned && <span className="text-xs text-muted">📌</span>}
          </p>
        )}
        {editing !== null ? (
          <form className="mt-1 space-y-1" onSubmit={(e) => { e.preventDefault(); if (editing.trim()) act.mutate(() => api(base, { method: 'PATCH', body: { content: editing } })); }}>
            <Textarea rows={2} value={editing} maxLength={2000} onChange={(e) => setEditing(e.target.value)} aria-label="Nachricht bearbeiten" autoFocus onKeyDown={(e) => { if (e.key === 'Escape') setEditing(null); }} />
            <div className="flex gap-2"><Button size="sm" type="submit" disabled={act.isPending || !editing.trim()}>Speichern</Button><Button size="sm" variant="ghost" type="button" onClick={() => setEditing(null)}>Abbrechen</Button></div>
          </form>
        ) : m.content && <p className={`whitespace-pre-wrap break-words text-sm ${m.system ? 'italic text-muted' : ''}`}>{m.content}{m.editedAt && <span className="ml-1 text-[10px] text-muted">(bearbeitet)</span>}</p>}
        {!m.content && m.system && <p className="text-sm italic text-muted">Systemnachricht</p>}
        {m.stickers.map((s) => <p key={s} className="text-sm text-muted">[Sticker: {s}]</p>)}
        {m.embeds.map((e, i) => (
          <div key={i} className="mt-1 max-w-xl rounded border-l-4 bg-panel-2 p-2 text-sm" style={{ borderLeftColor: e.color != null ? `#${e.color.toString(16).padStart(6, '0')}` : undefined }}>
            {e.title && (e.url ? <a href={e.url} target="_blank" rel="noreferrer noopener" className="font-semibold underline">{e.title}</a> : <p className="font-semibold">{e.title}</p>)}
            {e.description && <p className="whitespace-pre-wrap break-words text-muted">{e.description}</p>}
            {e.image && <img src={e.image} alt="" loading="lazy" className="mt-1 max-h-48 rounded" />}
          </div>
        ))}
        {m.attachments.map((a) => (
          a.contentType?.startsWith('image/')
            ? <a key={a.id} href={a.url} target="_blank" rel="noreferrer noopener" className="mt-1 block"><img src={a.url} alt={a.name} loading="lazy" className="max-h-64 max-w-full rounded" /></a>
            : <a key={a.id} href={a.url} target="_blank" rel="noreferrer noopener" className="mt-1 flex w-fit items-center gap-1 rounded border border-line px-2 py-1 text-xs hover:bg-panel-2"><Paperclip size={12} aria-hidden />{a.name} <span className="text-muted">({Math.ceil(a.size / 1024)} KB)</span></a>
        ))}
        {!!m.reactions?.length && <div className="mt-1 flex flex-wrap gap-1">
          {m.reactions.map((r) => (
            <button key={r.emoji} type="button" onClick={() => react(r.emoji, !r.me)} title={r.me ? 'Reaktion des Bots entfernen' : 'Als Bot mitreagieren'}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${r.me ? 'border-primary bg-primary/10' : 'border-line hover:bg-panel-2'}`}>{r.label}<span className="font-medium">{r.count}</span></button>
          ))}
        </div>}
        {act.error && <ErrorState error={act.error} />}
      </div>
    </li>
  );
}
