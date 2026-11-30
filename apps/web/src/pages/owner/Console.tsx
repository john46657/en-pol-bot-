import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Pause, Play, Search, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, ErrorState, Input, Select } from '../../components/ui';

interface Line { seq: number; at: string; source: 'api' | 'bot'; level: 'error' | 'warn' | 'info'; text: string }
const LEVEL_CLS: Record<Line['level'], string> = { error: 'text-danger', warn: 'text-warning', info: 'text-fg' };

/** Owner-Bereich → Konsole: Live-Logs von API und Bot (Geheimnisse geschwärzt, nur im Speicher). */
export function OwnerConsole() {
  const [live, setLive] = useState(true);
  const [source, setSource] = useState<'' | 'api' | 'bot'>('');
  const [level, setLevel] = useState<'' | 'warn' | 'error'>('');
  const [f, setF] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [after, setAfter] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [stick, setStick] = useState(true);
  const q = useQuery({ queryKey: ['owner', 'logs', after], queryFn: () => api<{ lines: Line[]; lastSeq: number }>('/owner/logs', { query: { after: after || undefined, limit: after ? 500 : 1000 } }), refetchInterval: live ? 3_000 : false });
  useEffect(() => {
    const d = q.data;
    if (!d) return;
    if (d.lines.length) setLines((prev) => [...prev, ...d.lines.filter((l) => !prev.length || l.seq > prev[prev.length - 1]!.seq)].slice(-2000));
    if (d.lastSeq !== after) setAfter(d.lastSeq);
  }, [q.data, after]);
  const ff = f.trim().toLowerCase();
  const shown = lines.filter((l) => (!source || l.source === source) && (!level || l.level === 'error' || (level === 'warn' && l.level === 'warn')) && (!ff || l.text.toLowerCase().includes(ff)));
  useEffect(() => { if (stick && box.current) box.current.scrollTop = box.current.scrollHeight; }, [shown.length, stick]);
  const errors = lines.filter((l) => l.level === 'error').length;
  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        {live ? <Badge tone="success">Live · alle 3 s</Badge> : <Badge>Pausiert</Badge>}
        <Button size="sm" variant="secondary" onClick={() => setLive(!live)}>{live ? <><Pause size={14} aria-hidden className="mr-1 inline" />Pause</> : <><Play size={14} aria-hidden className="mr-1 inline" />Weiter</>}</Button>
        <Select value={source} onChange={(e) => setSource(e.target.value as typeof source)} aria-label="Quelle" className="w-auto"><option value="">API + Bot</option><option value="api">Nur API</option><option value="bot">Nur Bot</option></Select>
        <Select value={level} onChange={(e) => setLevel(e.target.value as typeof level)} aria-label="Stufe" className="w-auto"><option value="">Alles</option><option value="warn">Warnungen + Fehler</option><option value="error">Nur Fehler</option></Select>
        <div className="relative min-w-[12rem] flex-1"><Search size={14} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" /><Input value={f} onChange={(e) => setF(e.target.value)} placeholder="Suchen …" aria-label="Logs durchsuchen" className="pl-8" /></div>
        {errors > 0 && <Badge tone="danger">{errors} Fehler</Badge>}
        <Button size="sm" variant="ghost" onClick={() => setLines([])} title="Ansicht leeren"><Trash2 size={14} aria-hidden /></Button>
      </div>
      {q.error && <ErrorState error={q.error} />}
      <div ref={box} onScroll={() => { const el = box.current; if (el) setStick(el.scrollHeight - el.scrollTop - el.clientHeight < 40); }}
        className="card h-[65vh] overflow-auto p-0 font-mono text-xs leading-5" role="log" aria-live="off" aria-label="Logs">
        {!shown.length && <p className="p-4 font-sans text-sm text-muted">{lines.length ? 'Nichts passt zum Filter.' : 'Noch keine Ausgaben seit dem Start. Bot-Logs kommen, sobald der neue Bot läuft.'}</p>}
        <table className="w-full border-collapse"><tbody>
          {shown.map((l) => (
            <tr key={l.seq} className={`align-top hover:bg-panel-2 ${l.level === 'error' ? 'bg-danger/5' : ''}`}>
              <td className="whitespace-nowrap px-2 text-muted">{new Date(l.at).toLocaleTimeString('de-DE')}</td>
              <td className="px-1"><span className={`rounded px-1 text-[10px] font-semibold uppercase ${l.source === 'bot' ? 'bg-primary/15 text-primary' : 'bg-panel-2 text-muted'}`}>{l.source}</span></td>
              <td className={`w-full whitespace-pre-wrap break-all px-2 ${LEVEL_CLS[l.level]}`}>{l.text}</td>
            </tr>
          ))}
        </tbody></table>
      </div>
      <p className="text-xs text-muted">Tokens, Passwörter und Schlüssel werden vor dem Anzeigen geschwärzt. Nichts davon wird gespeichert – nach einem Neustart beginnt die Konsole leer.</p>
    </div>
  );
}
