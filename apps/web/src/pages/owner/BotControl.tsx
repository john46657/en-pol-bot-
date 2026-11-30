import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Activity, Power, Save } from 'lucide-react';
import { api } from '../../lib/api';
import { Badge, Button, Card, confirmDialog, ErrorState, Field, Input, Select, SkeletonRows } from '../../components/ui';
import type { BotStatus } from './types';

const STATUSES = { online: 'Online', idle: 'Abwesend', dnd: 'Bitte nicht stören', invisible: 'Unsichtbar' } as const;
const ACTIVITIES = { keine: 'Keine Aktivität', spielt: 'Spielt …', streamt: 'Streamt …', hoert: 'Hört …', schaut: 'Schaut …', wettkampf: 'Tritt an in …', benutzerdefiniert: 'Eigener Text' } as const;
type Presence = { status: keyof typeof STATUSES; activity: keyof typeof ACTIVITIES; text: string; url: string };

const uptime = (s: number) => {
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return [d && `${d} T`, (d || h) && `${h} Std`, `${m} Min`].filter(Boolean).join(' ');
};

/** Owner-Bereich → Bot: Status, Diagnose, Status-Text (Presence) und Neustart. */
export function OwnerBot() {
  const q = useQuery({ queryKey: ['owner', 'bot'], queryFn: () => api<BotStatus>('/owner/bot'), refetchInterval: 10_000 });
  const r = q.data?.report;
  const [p, setP] = useState<Presence>({ status: 'online', activity: 'keine', text: '', url: '' });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (loaded || !r?.presence) return;
    const x = r.presence;
    setP({ status: (x.status in STATUSES ? x.status : 'online') as Presence['status'], activity: (x.activity in ACTIVITIES ? x.activity : 'keine') as Presence['activity'], text: x.text ?? '', url: x.url ?? '' });
    setLoaded(true);
  }, [r, loaded]);
  const save = useMutation({ mutationFn: () => api('/owner/bot/presence', { method: 'PUT', body: { status: p.status, activity: p.activity, text: p.activity === 'keine' ? null : p.text || null, url: p.activity === 'streamt' ? p.url || null : null } }) });
  const restart = useMutation({ mutationFn: () => api('/owner/bot/restart', { method: 'POST' }) });

  return (
    <div className="space-y-4">
      {q.isLoading && <SkeletonRows rows={4} />}
      {q.error && <ErrorState error={q.error} onRetry={() => void q.refetch()} />}
      {q.data && (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title={<span className="inline-flex items-center gap-2"><Activity size={16} aria-hidden />Status</span>} actions={q.data.online ? <Badge tone="success">Online</Badge> : <Badge tone="danger">Offline</Badge>}>
            {!r ? <p className="text-sm text-muted">Der Bot hat sich seit dem Start der API noch nicht gemeldet. Läuft er (in der neuen Version)?</p> : (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {r.avatar && <img src={r.avatar} alt="" className="size-12 rounded-full" />}
                  <div><p className="font-semibold">{r.tag ?? '—'}</p><p className="text-xs text-muted">ID {r.id ?? '—'}</p></div>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
                  <div><dt className="text-xs text-muted">Ping</dt><dd className="font-semibold">{r.wsPing >= 0 ? `${r.wsPing} ms` : '—'}</dd></div>
                  <div><dt className="text-xs text-muted">Läuft seit</dt><dd className="font-semibold">{uptime(r.uptimeSec)}</dd></div>
                  <div><dt className="text-xs text-muted">Server</dt><dd className="font-semibold">{r.guilds}</dd></div>
                  <div><dt className="text-xs text-muted">Arbeitsspeicher</dt><dd className="font-semibold">{r.memoryMb.toFixed(0)} MB</dd></div>
                  <div><dt className="text-xs text-muted">Node.js</dt><dd className="font-semibold">{r.node}</dd></div>
                  <div><dt className="text-xs text-muted">Letzte Meldung</dt><dd className="font-semibold">{q.data.reportedAt ? new Date(q.data.reportedAt).toLocaleTimeString('de-DE') : '—'}</dd></div>
                </dl>
                <div>
                  <p className="mb-1 text-xs text-muted">Privilegierte Intents (Discord Developer Portal → Bot)</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={r.intents.content ? 'success' : 'danger'}>Message Content {r.intents.content ? 'an' : 'aus'}</Badge>
                    <Badge tone={r.intents.members ? 'success' : 'warning'}>Server Members {r.intents.members ? 'an' : 'aus'}</Badge>
                    <Badge tone={r.intents.presences ? 'success' : 'warning'}>Presence {r.intents.presences ? 'an' : 'aus'}</Badge>
                  </div>
                  {!r.intents.content && <p className="mt-1 text-xs text-danger">Ohne „Message Content“ sind Nachrichtentexte in Kanälen und im Live-Feed leer.</p>}
                </div>
              </div>
            )}
          </Card>

          <Card title="Status-Text">
            <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Status">{(id) => <Select id={id} value={p.status} onChange={(e) => setP({ ...p, status: e.target.value as Presence['status'] })}>{Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}</Field>
                <Field label="Aktivität">{(id) => <Select id={id} value={p.activity} onChange={(e) => setP({ ...p, activity: e.target.value as Presence['activity'] })}>{Object.entries(ACTIVITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>}</Field>
              </div>
              {p.activity !== 'keine' && <Field label="Text">{(id) => <Input id={id} value={p.text} maxLength={128} onChange={(e) => setP({ ...p, text: e.target.value })} placeholder="z. B. Emden RP" />}</Field>}
              {p.activity === 'streamt' && <Field label="Stream-Link" hint="Twitch oder YouTube">{(id) => <Input id={id} value={p.url} onChange={(e) => setP({ ...p, url: e.target.value })} placeholder="https://twitch.tv/…" />}</Field>}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={save.isPending || (p.activity !== 'keine' && !p.text.trim())}><Save size={14} aria-hidden className="mr-1 inline" />Übernehmen</Button>
                {save.isSuccess && <span className="text-sm text-success">Gesendet – der Bot übernimmt es in wenigen Sekunden.</span>}
              </div>
              {save.error && <ErrorState error={save.error} />}
            </form>
          </Card>

          <Card title="Neustart">
            <div className="space-y-3">
              <p className="text-sm text-muted">Der Bot meldet sich bei Discord ab und beendet sich. Im Hosting-Paket (start.js) startet er nach etwa 10 Sekunden von selbst neu. Läuft nur <code>bot.js</code> allein, muss das Panel ihn neu starten.</p>
              {r?.standalone && <p className="text-sm text-warning">Der Bot läuft allein (bot.js) – ob er automatisch wieder hochkommt, hängt vom Panel ab.</p>}
              <Button variant="danger" disabled={restart.isPending || !q.data.online} onClick={() => void confirmDialog('Bot wirklich neu starten? Er ist dann kurz offline.', { title: 'Bot neu starten', confirmLabel: 'Neu starten', danger: true }).then((ok) => ok && restart.mutate())}>
                <Power size={14} aria-hidden className="mr-1 inline" />Bot neu starten
              </Button>
              {restart.isSuccess && <p className="text-sm text-success">Auftrag gesendet – der Bot startet gleich neu.</p>}
              {restart.error && <ErrorState error={restart.error} />}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
