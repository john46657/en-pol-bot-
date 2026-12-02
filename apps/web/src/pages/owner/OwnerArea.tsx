import { Suspense } from 'react';
import { Link, NavLink, Navigate, Outlet } from 'react-router';
import { ArrowLeft, BarChart3, Bell, Bot, Ban, Crown, FolderTree, Gem, Hash, Megaphone, Radio, Server, SquareTerminal, Users } from 'lucide-react';
import { useIsBotOwner, useOwnerAlertCount } from '../../lib/owner';
import { SkeletonRows } from '../../components/ui';
import { ErrorBoundary } from '../../components/ErrorBoundary';

const TABS = [
  { to: '/owner/channels', label: 'Kanäle', icon: Hash },
  { to: '/owner/feed', label: 'Live-Feed', icon: Radio },
  { to: '/owner/alerts', label: 'Alarme', icon: Bell },
  { to: '/owner/send', label: 'Senden', icon: Megaphone },
  { to: '/owner/stats', label: 'Statistik', icon: BarChart3 },
  { to: '/owner/servers', label: 'Server', icon: Server },
  { to: '/owner/structure', label: 'Struktur', icon: FolderTree },
  { to: '/owner/members', label: 'Mitglieder', icon: Users },
  { to: '/owner/premium', label: 'Premium', icon: Gem },
  { to: '/owner/control', label: 'Sperren & Wartung', icon: Ban },
  { to: '/owner/bot', label: 'Bot', icon: Bot },
  { to: '/owner/console', label: 'Konsole', icon: SquareTerminal },
];

/**
 * Eigener Owner-Bereich mit eigenem Layout (nicht im Dashboard-Menü). Erreichbar nur über den Owner-Button oben im Dashboard,
 * den ausschließlich der Bot-Owner sieht. Alle anderen werden zum Dashboard umgeleitet; die API prüft jeden Abruf selbst.
 */
export function OwnerArea() {
  const owner = useIsBotOwner();
  const alerts = useOwnerAlertCount(!!owner);
  if (owner === undefined) return <div className="p-6"><SkeletonRows rows={4} /></div>;
  if (!owner) return <Navigate to="/dashboard" replace />;
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-warning/40 bg-panel">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <p className="flex items-center gap-2 text-lg font-bold"><Crown size={20} aria-hidden className="text-warning" />Owner-Bereich</p>
          <span className="rounded-full border border-warning/40 px-2 py-0.5 text-[11px] font-medium text-warning">nur für dich sichtbar</span>
          <Link to="/dashboard" className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-sm hover:bg-panel-2"><ArrowLeft size={14} aria-hidden />Zum Dashboard</Link>
        </div>
        <nav aria-label="Owner-Bereich" className="mx-auto flex max-w-[1600px] gap-1 overflow-x-auto px-4">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} className={({ isActive }) => `inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm ${isActive ? 'border-warning font-semibold text-fg' : 'border-transparent text-muted hover:text-fg'}`}>
              <t.icon size={15} aria-hidden />{t.label}
              {t.to === '/owner/alerts' && alerts > 0 && <span className="rounded-full bg-danger px-1.5 text-[11px] font-bold leading-4 text-danger-fg" aria-label={`${alerts} neu`}>{alerts > 99 ? '99+' : alerts}</span>}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 p-3 sm:p-4 lg:p-6">
        <ErrorBoundary><Suspense fallback={<SkeletonRows />}><Outlet /></Suspense></ErrorBoundary>
      </main>
    </div>
  );
}
