import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Gem } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { errText } from '../lib/tickets';
import { Badge, Button, Card, ErrorState, Field, Input, SkeletonRows, fmt } from './ui';

export interface PremiumStatus {
  guildId: string; server: string; active: boolean; permanent: boolean; expiresAt: string | null; daysLeft: number | null; expiringSoon: boolean;
  enforced: boolean; modules: { key: string; name: string; locked: boolean }[]; info: string | null; link: string | null;
  extras: { key: string; name: string; description: string; locked: boolean }[]; freeLimits: { key: string; label: string; max: number }[];
}

/** Premium eines Servers: Status, Premium-Module, Code einlösen (nur mit `modules.manage`; das Backend prüft selbst). */
export function PremiumCard({ guildId, className }: { guildId: string; className?: string }) {
  const qc = useQueryClient();
  const { can, user } = useAuth();
  const here = user?.guildId === guildId;
  const q = useQuery({ queryKey: ['premium', guildId], queryFn: () => api<PremiumStatus>('/premium', { query: here ? {} : { guildId } }), retry: false });
  const [code, setCode] = useState('');
  const redeem = useMutation({
    mutationFn: () => api<{ expiresAt: string | null; permanent: boolean; added: string }>('/premium/redeem', { method: 'POST', body: { code, ...(here ? {} : { guildId }) } }),
    onSuccess: () => {
      setCode('');
      void qc.invalidateQueries({ queryKey: ['premium', guildId] });
      void qc.invalidateQueries({ queryKey: ['ms-modules'] });
      // Profil neu laden: freigeschaltete Module erscheinen sofort im Menü
      void qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
  const s = q.data;
  return (
    <Card className={className} title={<span className="inline-flex items-center gap-2"><Gem size={16} aria-hidden className="text-purple-500" />Premium</span>}
      actions={s ? (s.active ? <Badge tone="success">{s.permanent ? 'Dauerhaft aktiv' : `aktiv bis ${fmt(s.expiresAt!)}`}</Badge> : <Badge>kein Premium</Badge>) : null}>
      {q.isLoading ? <SkeletonRows rows={2} /> : q.error || !s ? <ErrorState error={q.error} onRetry={() => void q.refetch()} /> : (
        <div className="space-y-3">
          {s.expiringSoon && <p role="status" className="rounded-md border border-warning/50 bg-warning/10 p-2 text-sm">⏳ Premium läuft in {s.daysLeft === 1 ? '1 Tag' : `${s.daysLeft} Tagen`} ab. Mit einem neuen Code wird ab dem bisherigen Ende verlängert.</p>}
          {!s.active && s.expiresAt && <p className="text-sm text-muted">Premium ist am {fmt(s.expiresAt)} abgelaufen.</p>}
          {s.modules.length > 0 ? (
            <div>
              <p className="mb-1 text-sm font-medium">Premium-Module</p>
              <ul className="flex flex-wrap gap-2">{s.modules.map((m) => <li key={m.key}><Badge tone={m.locked ? 'warning' : 'success'}>{m.locked ? '🔒' : '✓'} {m.name}</Badge></li>)}</ul>
              {!s.enforced && <p className="mt-1 text-xs text-muted">Zurzeit sind alle Module auch ohne Premium freigeschaltet.</p>}
              {s.modules.some((m) => m.locked) && <p className="mt-1 text-xs text-muted">Gesperrte Module sind nur ausgeblendet – die Daten bleiben erhalten und sind mit Premium sofort wieder da.</p>}
            </div>
          ) : null}
          {s.extras.length > 0 && (
            <div>
              <p className="mb-1 text-sm font-medium">Nur mit Premium</p>
              <ul className="grid gap-1.5 sm:grid-cols-2">{s.extras.map((x) => (
                <li key={x.key} className="flex items-start gap-2 rounded-md border border-line px-2.5 py-1.5 text-sm">
                  <span aria-hidden>{x.locked ? '🔒' : '✅'}</span>
                  <span><span className="font-medium">{x.name}</span><span className="block text-xs text-muted">{x.description}</span></span>
                </li>
              ))}</ul>
              {s.freeLimits.length > 0 && !s.active && s.enforced && <p className="mt-1 text-xs text-muted">Ohne Premium: {s.freeLimits.map((l) => `höchstens ${l.max} ${l.label}`).join(', ')}.</p>}
            </div>
          )}
          {!s.modules.length && !s.extras.length && <p className="text-sm text-muted">Zurzeit gehört nichts zu Premium.</p>}
          {!s.active && (s.info || s.link) && (
            <div className="rounded-md border border-line p-3 text-sm">
              {s.info && <p className="whitespace-pre-line">{s.info}</p>}
              {s.link && <a href={s.link} target="_blank" rel="noreferrer noopener" className="mt-1 inline-block text-primary underline">Premium bekommen</a>}
            </div>
          )}
          {can('modules.manage') && !s.permanent && (
            <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); redeem.mutate(); }}>
              <div className="min-w-[16rem] flex-1"><Field label="Premium-Code einlösen">{(id) => <Input id={id} placeholder="PREM-XXXX-XXXX-XXXX" autoComplete="off" spellCheck={false} className="font-mono uppercase" value={code} onChange={(e) => setCode(e.target.value)} />}</Field></div>
              <Button type="submit" disabled={!code.trim() || redeem.isPending}>Einlösen</Button>
            </form>
          )}
          {redeem.isSuccess && <p role="status" className="text-sm text-success">Premium freigeschaltet: {redeem.data.permanent ? 'dauerhaft' : `${redeem.data.added} hinzugefügt, bis ${fmt(redeem.data.expiresAt!)}`}.</p>}
          {redeem.error && <p role="alert" className="text-sm text-danger">{errText(redeem.error)}</p>}
        </div>
      )}
    </Card>
  );
}
