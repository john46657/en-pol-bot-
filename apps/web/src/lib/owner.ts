import { useQuery } from '@tanstack/react-query';
import { api } from './api';

/** Ist der angemeldete Benutzer der Bot-Owner? (`undefined` = wird noch geprüft). Die API prüft bei jedem Abruf selbst. */
export function useIsBotOwner(enabled = true) {
  const q = useQuery({ queryKey: ['owner', 'me'], queryFn: () => api<{ owner: boolean }>('/owner/me'), enabled, staleTime: 5 * 60_000, retry: false });
  return q.isError ? false : q.data?.owner;
}
