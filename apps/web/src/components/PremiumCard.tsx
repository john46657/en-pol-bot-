import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Gem, Lock } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { Badge, Button, Card, ErrorState, Input, confirmDialog } from './ui';

interface Status { guildId: string | null; trial: { available: boolean; used: boolean; days: number; tierLabel: string } | null; state: { active: boolean; expired: boolean; expiresAt: string | null; daysLeft: number | null }; tierLabel: string | null; soon?: boolean; locked: string[]; lockedAll: Record<string, { name: string; tierLabel: string }> }
const date = (iso: string) => new Date(iso).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });

/** Premium des gewählten Servers: Stand, Premium-Module, Code einlösen (Recht „Module verwalten“). */
export function PremiumCard() {
  const { user, can } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['premium', 'status', user?.guildId], queryFn: () => api<Status>('/premium/status'), enabled: !!user?.guildId });
  const [code, setCode] = useState('');
  const trial = useMutation({ mutationFn: () => api<{ tierLabel: string }>('/premium/trial', { method: 'POST' }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['premium'] }); void qc.invalidateQueries({ queryKey: ['me'] }); } });
  const redeem = useMutation({ mutationFn: () => api<{ tierLabel: string }>('/premium/redeem', { method: 'POST', body: { code } }), onSuccess: () => { setCode(''); void qc.invalidateQueries({ queryKey: ['premium'] }); void qc.invalidateQueries({ queryKey: ['me'] }); } });
  if (!user?.guildId || !q.data) return q.error ? <ErrorState error={q.error} /> : null;
  const s = q.data;
  const modules = Object.entries(s.lockedAll);
  return (
    <Card title={<span className="flex items-center gap-2"><Gem size={16} aria-hidden />Premium dieses Servers</span>}>
      <p className="flex flex-wrap items-center gap-2 text-sm">
        {s.state.active ? <><Badge tone="warning">{s.tierLabel}</Badge><span className={s.soon ? 'font-semibold text-warning' : 'text-muted'}>{s.state.expiresAt ? `bis ${date(s.state.expiresAt)} (noch ${s.state.daysLeft} ${s.state.daysLeft === 1 ? 'Tag' : 'Tage'})` : 'unbegrenzt'}</span></>
          : <span className="text-muted">{s.state.expired && s.state.expiresAt ? `Premium ist am ${date(s.state.expiresAt)} abgelaufen.` : 'Kein Premium.'}</span>}
      </p>
      {modules.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {modules.map(([k, m]) => <li key={k}><Badge tone={s.locked.includes(k) ? 'neutral' : 'success'}>{s.locked.includes(k) && <Lock size={10} aria-hidden className="mr-1 inline" />}{m.name} · {m.tierLabel}</Badge></li>)}
        </ul>
      ) : <p className="mt-2 text-sm text-muted">Alle Module sind ohne Premium nutzbar.</p>}
      {can('modules.manage') && (
        <form className="mt-3 flex max-w-md gap-2" onSubmit={(e) => { e.preventDefault(); redeem.mutate(); }}>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="PREM-XXXX-XXXX-XXXX" aria-label="Premium-Code" maxLength={40} className="font-mono" />
          <Button type="submit" disabled={code.trim().length < 8 || redeem.isPending}>Einlösen</Button>
        </form>
      )}
      {can('modules.manage') && s.trial?.available && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-warning/40 bg-warning/5 p-3 text-sm">
          <span className="flex-1">Kostenlos testen: {s.trial.days} Tage {s.trial.tierLabel} – einmal je Server.</span>
          <Button variant="secondary" disabled={trial.isPending} onClick={async () => { if (await confirmDialog(`Testphase jetzt starten? Sie läuft ${s.trial!.days} Tage und geht je Server nur einmal.`, { title: 'Testphase starten', confirmLabel: 'Starten' })) trial.mutate(); }}>Testphase starten</Button>
        </div>
      )}
      {trial.error && <ErrorState error={trial.error} />}
      {trial.isSuccess && <p className="mt-2 text-sm text-success">Testphase läuft – dieser Server hat jetzt {trial.data.tierLabel}.</p>}
      {redeem.error && <ErrorState error={redeem.error} />}
      {redeem.isSuccess && <p className="mt-2 text-sm text-success">Eingelöst – dieser Server hat jetzt {redeem.data.tierLabel}.</p>}
    </Card>
  );
}
