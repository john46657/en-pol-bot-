import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Bot, Paperclip, Pause, Play, Search, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, EmptyState, ErrorState, Input, Select } from '../../components/ui';
import type { FeedMessage, OwnerGuild } from './types';

const MAX = 500;
const time = (iso: string) => new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** Owner-Bereich → Live-Feed: jede neue Nachricht aus allen Kanälen aller Server, wie sie geschrieben wird (meldet der Bot). */
export function OwnerFeed() {
  const [live, setLive] = useState(true);
  const [guildId, setGuildId] = useState('');
  const [filter, setFilter] = useState('');
  const [hideBots, setHideBots] = useState(false);
  const [items, setItems] = useState<FeedMessage[]>([]);
  const [after, setAfter] = useState(0);
  const guilds = useQuery({ queryKey: ['owner', 'channels'], queryFn: () => api<{ guilds: OwnerGuild[] }>('/owner/channels') });
  const q = useQuery({
    queryKey: ['owner', 'feed', after],
    queryFn: () => api<{ messages: FeedMessage[]; lastSeq: number }>('/owner/feed', { query: { after: after || undefined, limit: 200 } }),
    refetchInterval: live ? 2_000 : false,
  });
  useEffect(() => {
    const d = q.data;
    if (!d) return;
    if (d.messages.length) setItems((prev) => [...d.messages, ...prev.filter((p) => !d.messages.some((m) => m.seq === p.seq))].slice(0, MAX));
    if (d.lastSeq !== after) setAfter(d.lastSeq);
  }, [q.data, after]);

  const f = filter.trim().toLowerCase();
  const shown = items.filter((m) => (!guildId || m.guildId === guildId) && (!hideBots || !m.bot) && (!f || m.content.toLowerCase().includes(f) || m.authorName.toLowerCase().includes(f) || m.channelName.toLowerCase().includes(f)));

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        {live ? <Badge tone="success">Live · alle 2 s</Badge> : <Badge>Pausiert</Badge>}
        <Button size="sm" variant="secondary" onClick={() => setLive(!live)}>{live ? <><Pause size={14} aria-hidden className="mr-1 inline" />Pause</> : <><Play size={14} aria-hidden className="mr-1 inline" />Weiter</>}</Button>
        <Select value={guildId} onChange={(e) => setGuildId(e.target.value)} aria-label="Server" className="w-auto">
          <option value="">Alle Server</option>
          {(guilds.data?.guilds ?? []).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </Select>
        <div className="relative min-w-[12rem] flex-1"><Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" /><Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Text, Name oder Kanal …" aria-label="Feed filtern" className="pl-8" /></div>
        <label className="inline-flex items-center gap-1.5 text-sm"><input type="checkbox" checked={hideBots} onChange={(e) => setHideBots(e.target.checked)} />Bots ausblenden</label>
        <Button size="sm" variant="ghost" onClick={() => setItems([])} title="Ansicht leeren"><Trash2 size={14} aria-hidden /></Button>
      </div>
      <p className="text-xs text-muted">Der Bot meldet jede neue Nachricht, sobald sie geschrieben wird. Nichts wird gespeichert: nach einem Neustart der API ist der Feed leer, ältere Nachrichten findest du unter „Kanäle“.</p>
      {q.error && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
      {!shown.length && <div className="card p-6"><EmptyState text={items.length ? 'Nichts passt zum Filter.' : 'Noch keine neuen Nachrichten.'} hint={items.length ? undefined : 'Sobald irgendwo etwas geschrieben wird, taucht es hier auf. Läuft der Bot in der neuen Version?'} /></div>}
      <ol className="card divide-y divide-line p-0">
        {shown.map((m) => (
          <li key={m.seq} className="flex gap-3 px-3 py-2.5">
            {m.authorAvatar ? <img src={m.authorAvatar} alt="" className="size-8 shrink-0 rounded-full" /> : <div aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-panel-2 text-sm font-semibold">{m.authorName.slice(0, 1).toUpperCase()}</div>}
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span className="font-semibold">{m.authorName}</span>
                {m.bot && <span className="inline-flex items-center gap-0.5 rounded bg-primary/20 px-1 text-[10px] font-semibold uppercase text-primary"><Bot size={10} aria-hidden />Bot</span>}
                <Link to={`/owner/channels?guild=${m.guildId}&channel=${m.channelId}`} className="text-xs text-primary hover:underline">#{m.channelName}</Link>
                <span className="text-xs text-muted">{m.guildName}</span>
                <time dateTime={m.createdAt} className="ml-auto text-xs text-muted">{time(m.createdAt)}</time>
              </p>
              {m.content ? <p className="whitespace-pre-wrap break-words text-sm">{m.content}</p> : !m.attachments && !m.embeds && <p className="text-sm italic text-muted">(kein Text – Message Content Intent an?)</p>}
              {(m.attachments > 0 || m.embeds > 0) && <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">{m.attachments > 0 && <span className="inline-flex items-center gap-1"><Paperclip size={12} aria-hidden />{m.attachments} Anhang{m.attachments > 1 ? 'e' : ''}</span>}{m.embeds > 0 && <span>{m.embeds} Embed{m.embeds > 1 ? 's' : ''}</span>}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
