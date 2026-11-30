import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from './api';

/** Ist der angemeldete Benutzer der Bot-Owner? (`undefined` = wird noch geprüft). Die API prüft bei jedem Abruf selbst. */
export function useIsBotOwner(enabled = true) {
  const q = useQuery({ queryKey: ['owner', 'me'], queryFn: () => api<{ owner: boolean }>('/owner/me'), enabled, staleTime: 5 * 60_000, retry: false });
  return q.isError ? false : q.data?.owner;
}

const SEEN_KEY = 'owner.alerts.seen';
const readSeen = () => { try { return Number(localStorage.getItem(SEEN_KEY) ?? 0) || 0; } catch { return 0; } };

/** Neue Stichwort-Alarme seit dem letzten Ansehen (Zähler am Owner-Button und am Reiter „Alarme“). */
export function useOwnerAlertCount(enabled: boolean) {
  const [seen, setSeen] = useState(readSeen);
  useEffect(() => {
    const on = () => setSeen(readSeen());
    window.addEventListener('owner-alerts-seen', on);
    return () => window.removeEventListener('owner-alerts-seen', on);
  }, []);
  const q = useQuery({ queryKey: ['owner', 'alerts', 'count', seen], queryFn: () => api<{ alerts: unknown[]; lastSeq: number }>('/owner/alerts', { query: { after: seen || undefined } }), enabled, refetchInterval: 20_000, retry: false });
  // API neu gestartet (Laufnummer kleiner als gesehen) → alles Neue zählt
  const count = q.data ? (q.data.lastSeq < seen ? q.data.lastSeq : q.data.alerts.length) : 0;
  return count;
}

/** Alarme bis zu dieser Laufnummer als gesehen merken. */
export function useMarkAlertsSeen() {
  return useCallback((seq: number) => {
    try { localStorage.setItem(SEEN_KEY, String(seq)); } catch { /* ohne Speicher zählt der Zähler eben weiter */ }
    window.dispatchEvent(new Event('owner-alerts-seen'));
  }, []);
}
