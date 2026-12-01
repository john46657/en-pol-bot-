import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Info, TriangleAlert, X } from 'lucide-react';
import { api } from '../lib/api';

interface Banner { text: string; level: 'info' | 'warning' | 'danger'; until: string | null; updatedAt: string }
const KEY = 'owner.banner.hidden';
const STYLE = { info: 'border-info/40 bg-info/10 text-info', warning: 'border-warning/50 bg-warning/10 text-warning', danger: 'border-danger/50 bg-danger/10 text-danger' } as const;
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

/** Mitteilung des Bot-Owners (z. B. Wartung) oben in jedem Dashboard. Ausblenden gilt nur für diese eine Mitteilung. */
export function OwnerBanner() {
  const q = useQuery({ queryKey: ['premium', 'banner'], queryFn: () => api<{ banner: Banner | null }>('/premium/banner'), refetchInterval: 120_000, retry: false });
  const [hidden, setHidden] = useState(read);
  const b = q.data?.banner;
  if (!b || hidden === b.updatedAt) return null;
  const Icon = b.level === 'info' ? Info : TriangleAlert;
  return (
    <div role={b.level === 'info' ? 'status' : 'alert'} className={`mb-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${STYLE[b.level]}`}>
      <Icon size={16} aria-hidden className="mt-0.5 shrink-0" />
      <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-fg">{b.text}</p>
      <button type="button" aria-label="Mitteilung ausblenden" className="rounded p-0.5 hover:bg-panel-2" onClick={() => { try { localStorage.setItem(KEY, b.updatedAt); } catch { /* dann eben nur bis zum Neuladen */ } setHidden(b.updatedAt); }}><X size={14} aria-hidden /></button>
    </div>
  );
}
