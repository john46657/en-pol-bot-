import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Paperclip, Search, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Button, confirmDialog, EmptyState, ErrorState, Field, Input, Modal, Select } from '../../components/ui';

interface Hit { id: string; content: string; createdAt: string; author: { id: string; name: string; username: string; bot: boolean }; attachments: unknown[]; embeds: { title: string | null }[] }
interface SearchRes { scanned: number; oldest: string | null; matches: Hit[] }
const DAY = 86_400_000;

/**
 * Verlauf eines Kanals durchsuchen (Text, Person, mit Anhang) und Treffer gesammelt löschen. Discord bietet Bots keine Suche –
 * es werden die letzten N Nachrichten geladen und hier gefiltert.
 */
export function SearchPanel({ channelId, channelName, onClose, onDeleted }: { channelId: string; channelName: string; onClose: () => void; onDeleted: () => void }) {
  const [text, setText] = useState('');
  const [author, setAuthor] = useState('');
  const [depth, setDepth] = useState(500);
  const [att, setAtt] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const search = useMutation({
    mutationFn: () => api<SearchRes>(`/owner/channels/${channelId}/search`, { query: { text: text || undefined, author: author || undefined, depth, hasAttachment: att ? '1' : undefined } }),
    onSuccess: (r) => setSel(new Set(r.matches.map((m) => m.id))),
  });
  const purge = useMutation({
    mutationFn: (ids: string[]) => api<{ deleted: number; skipped: number; errors: string[] }>(`/owner/channels/${channelId}/purge`, { method: 'POST', body: { ids } }),
    onSuccess: () => { onDeleted(); search.mutate(); },
  });
  const hits = search.data?.matches ?? [];
  const oldCount = hits.filter((m) => sel.has(m.id) && Date.now() - Date.parse(m.createdAt) > 14 * DAY).length;
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const doPurge = () => void confirmDialog(<>{sel.size} Nachricht{sel.size === 1 ? '' : 'en'} in #{channelName} endgültig löschen?{oldCount > 0 && <><br /><span className="text-warning">{oldCount} davon sind älter als 14 Tage – die löscht Discord nur einzeln und langsam (höchstens 50 pro Durchgang).</span></>}</>, { title: 'Nachrichten löschen', confirmLabel: 'Löschen', danger: true }).then((ok) => ok && purge.mutate([...sel]));
  return (
    <Modal open wide title={`#${channelName} durchsuchen`} onClose={onClose}>
      <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); search.mutate(); }}>
        <Field label="Text enthält">{(id) => <Input id={id} value={text} onChange={(e) => setText(e.target.value)} autoFocus />}</Field>
        <Field label="Von (Name oder ID)">{(id) => <Input id={id} value={author} onChange={(e) => setAuthor(e.target.value)} />}</Field>
        <Field label="Durchsuchen">{(id) => <Select id={id} value={depth} onChange={(e) => setDepth(Number(e.target.value))}><option value={200}>letzte 200</option><option value={500}>letzte 500</option><option value={1000}>letzte 1000</option><option value={2000}>letzte 2000</option></Select>}</Field>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={att} onChange={(e) => setAtt(e.target.checked)} />Nur mit Anhang</label>
        <Button type="submit" disabled={search.isPending}><Search size={14} aria-hidden className="mr-1 inline" />{search.isPending ? 'Sucht …' : 'Suchen'}</Button>
      </form>
      {search.error && <ErrorState error={search.error} />}
      {search.data && (
        <div className="mt-4 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span><b>{hits.length}</b> Treffer in {search.data.scanned} Nachrichten{search.data.oldest ? ` (bis ${new Date(search.data.oldest).toLocaleDateString('de-DE')})` : ''}</span>
            {hits.length > 0 && <>
              <button type="button" className="text-xs underline" onClick={() => setSel(new Set(hits.map((m) => m.id)))}>alle</button>
              <button type="button" className="text-xs underline" onClick={() => setSel(new Set())}>keine</button>
              <Button size="sm" variant="danger" className="ml-auto" disabled={!sel.size || purge.isPending} onClick={doPurge}><Trash2 size={14} aria-hidden className="mr-1 inline" />{sel.size} löschen</Button>
            </>}
          </div>
          {purge.data && <p className="rounded border border-line p-2 text-sm">{purge.data.deleted} gelöscht{purge.data.skipped ? `, ${purge.data.skipped} übrig` : ''}.{purge.data.errors.map((e) => <span key={e} className="block text-warning">{e}</span>)}</p>}
          {purge.error && <ErrorState error={purge.error} />}
          {!hits.length && <EmptyState text="Nichts gefunden." hint="Mehr Nachrichten durchsuchen oder Suchbegriffe lockern." />}
          <ul className="max-h-[50vh] divide-y divide-line overflow-y-auto rounded border border-line">
            {hits.map((m) => (
              <li key={m.id}>
                <label className="flex cursor-pointer gap-3 px-3 py-2 hover:bg-panel-2">
                  <input type="checkbox" checked={sel.has(m.id)} onChange={() => toggle(m.id)} className="mt-1" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 text-xs text-muted"><b className="text-sm text-fg">{m.author.name}</b>{m.author.bot && 'Bot'}<time dateTime={m.createdAt}>{new Date(m.createdAt).toLocaleString('de-DE')}</time>{m.attachments.length > 0 && <span className="inline-flex items-center gap-0.5"><Paperclip size={11} aria-hidden />{m.attachments.length}</span>}</span>
                    <span className="block whitespace-pre-wrap break-words text-sm">{m.content || m.embeds[0]?.title || <i className="text-muted">(kein Text)</i>}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}
