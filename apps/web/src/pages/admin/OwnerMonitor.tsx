import { useEffect, useMemo, useRef, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ArrowDown, Bot, Eye, EyeOff, Hash, MessagesSquare, Paperclip, Pause, Play, RefreshCw, Reply, Search, Volume2 } from 'lucide-react';
import { api } from '../../lib/api';
import { useIsBotOwner } from '../../lib/owner';
import { Badge, Button, EmptyState, ErrorState, Forbidden, Input, PageHeader, SkeletonRows } from '../../components/ui';

interface OwnerChannel { id: string; name: string; kind: 'text' | 'voice' | 'thread'; parentId: string | null; parentName: string | null; position: number; canView: boolean | null }
interface OwnerGuild { id: string; name: string; icon: string | null; channels: OwnerChannel[] }
interface OwnerMessage {
  id: string; channelId: string; content: string; createdAt: string; editedAt: string | null; pinned: boolean; system: boolean;
  author: { id: string; name: string; username: string; avatar: string | null; bot: boolean };
  attachments: { id: string; name: string; url: string; contentType: string | null; size: number }[];
  embeds: { title: string | null; description: string | null; url: string | null; color: number | null; image: string | null }[];
  stickers: string[];
  replyTo: { id: string; author: string; content: string } | null;
}
interface MessagesRes { guildId: string; channel: OwnerChannel; messages: OwnerMessage[]; contentHidden: boolean }

const REFRESH_MS = 5_000;
const time = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return today ? d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
};
const ChannelIcon = ({ kind }: { kind: OwnerChannel['kind'] }) => (kind === 'voice' ? <Volume2 size={14} aria-hidden /> : kind === 'thread' ? <MessagesSquare size={14} aria-hidden /> : <Hash size={14} aria-hidden />);

/** Owner-Seite: alle Kanäle aller Bot-Server und was dort geschrieben wird (live, alle 5 Sekunden). Nur für den Owner. */
export function OwnerMonitor() {
  const owner = useIsBotOwner();
  if (owner === undefined) return <SkeletonRows rows={4} />;
  if (!owner) return <Forbidden />;
  return <OwnerMonitorInner />;
}

function OwnerMonitorInner() {
  const ch = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[]; botReady: boolean }>('/owner/channels'), refetchInterval: 60_000 });
  const guilds = ch.data?.guilds ?? [];
  const [guildId, setGuildId] = useState('');
  const [channelId, setChannelId] = useState('');
  const [filter, setFilter] = useState('');
  const guild = guilds.find((g) => g.id === guildId) ?? guilds[0];
  useEffect(() => { if (!guildId && guilds[0]) setGuildId(guilds[0].id); }, [guildId, guilds]);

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
      <PageHeader title="Owner – Kanäle" icon={Eye} subtitle="Alle Kanäle der Bot-Server und was dort geschrieben wird. Nur für dich als Bot-Owner sichtbar; Nachrichten werden direkt bei Discord gelesen und nicht gespeichert." />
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
                    <button key={g.id} type="button" role="tab" aria-selected={g.id === guild.id} title={g.name} onClick={() => { setGuildId(g.id); setChannelId(''); }}
                      className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${g.id === guild.id ? 'border-accent bg-accent/10 font-medium' : 'border-line hover:bg-surface-2'}`}>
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
                    <button key={c.id} type="button" onClick={() => setChannelId(c.id)} aria-current={c.id === channelId ? 'page' : undefined}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm ${c.kind === 'thread' ? 'pl-6' : ''} ${c.id === channelId ? 'bg-accent/15 font-medium text-fg' : 'text-muted hover:bg-surface-2 hover:text-fg'}`}>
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
            return <MessageRow key={m.id} m={m} compact={compact} />;
          })}
        </ol>
      </div>
      {!atBottom && <div className="border-t border-line p-2 text-center"><Button size="sm" variant="ghost" onClick={() => { const el = scroller.current; if (el) el.scrollTop = el.scrollHeight; setAtBottom(true); }}><ArrowDown size={14} aria-hidden className="mr-1 inline" />Zu den neuesten</Button></div>}
    </div>
  );
}

function MessageRow({ m, compact }: { m: OwnerMessage; compact: boolean }) {
  return (
    <li className={`flex gap-3 ${compact ? '-mt-2' : ''}`}>
      <div className="w-9 shrink-0">
        {!compact && (m.author.avatar ? <img src={m.author.avatar} alt="" className="size-9 rounded-full" /> : <div aria-hidden className="grid size-9 place-items-center rounded-full bg-surface-2 text-sm font-semibold">{m.author.name.slice(0, 1).toUpperCase()}</div>)}
      </div>
      <div className="min-w-0 flex-1">
        {m.replyTo && <p className="mb-0.5 flex items-center gap-1 truncate text-xs text-muted"><Reply size={12} aria-hidden className="shrink-0" /><span className="font-medium">{m.replyTo.author}</span><span className="truncate">{m.replyTo.content || '…'}</span></p>}
        {!compact && (
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <span className="font-semibold" title={`@${m.author.username} · ${m.author.id}`}>{m.author.name}</span>
            {m.author.bot && <span className="inline-flex items-center gap-0.5 rounded bg-accent/20 px-1 text-[10px] font-semibold uppercase text-accent"><Bot size={10} aria-hidden />Bot</span>}
            <time dateTime={m.createdAt} className="text-xs text-muted">{time(m.createdAt)}</time>
            {m.pinned && <span className="text-xs text-muted">📌</span>}
          </p>
        )}
        {m.content && <p className={`whitespace-pre-wrap break-words text-sm ${m.system ? 'italic text-muted' : ''}`}>{m.content}{m.editedAt && <span className="ml-1 text-[10px] text-muted">(bearbeitet)</span>}</p>}
        {!m.content && m.system && <p className="text-sm italic text-muted">Systemnachricht</p>}
        {m.stickers.map((s) => <p key={s} className="text-sm text-muted">[Sticker: {s}]</p>)}
        {m.embeds.map((e, i) => (
          <div key={i} className="mt-1 max-w-xl rounded border-l-4 bg-surface-2 p-2 text-sm" style={{ borderLeftColor: e.color != null ? `#${e.color.toString(16).padStart(6, '0')}` : undefined }}>
            {e.title && (e.url ? <a href={e.url} target="_blank" rel="noreferrer noopener" className="font-semibold underline">{e.title}</a> : <p className="font-semibold">{e.title}</p>)}
            {e.description && <p className="whitespace-pre-wrap break-words text-muted">{e.description}</p>}
            {e.image && <img src={e.image} alt="" loading="lazy" className="mt-1 max-h-48 rounded" />}
          </div>
        ))}
        {m.attachments.map((a) => (
          a.contentType?.startsWith('image/')
            ? <a key={a.id} href={a.url} target="_blank" rel="noreferrer noopener" className="mt-1 block"><img src={a.url} alt={a.name} loading="lazy" className="max-h-64 max-w-full rounded" /></a>
            : <a key={a.id} href={a.url} target="_blank" rel="noreferrer noopener" className="mt-1 flex w-fit items-center gap-1 rounded border border-line px-2 py-1 text-xs hover:bg-surface-2"><Paperclip size={12} aria-hidden />{a.name} <span className="text-muted">({Math.ceil(a.size / 1024)} KB)</span></a>
        ))}
      </div>
    </li>
  );
}
