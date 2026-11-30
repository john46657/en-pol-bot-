import { AppError } from '../common/errors';

const API = 'https://discord.com/api/v10';

/**
 * Aufruf der Discord-API mit dem Bot-Token. `reason` erscheint im Discord-Audit-Log des Servers.
 * Netzwerkfehler → verständlicher Fehler; die Antwort selbst prüft `ensureOk`.
 */
export async function discord(token: string | undefined, method: string, path: string, body?: unknown, reason?: string): Promise<Response> {
  if (!token) throw new AppError('CAPABILITY_UNAVAILABLE', 'DISCORD_TOKEN ist in der API nicht gesetzt.');
  try {
    return await fetch(`${API}${path}`, {
      method,
      headers: { authorization: `Bot ${token}`, ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(reason ? { 'x-audit-log-reason': encodeURIComponent(reason.slice(0, 400)) } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new AppError('CAPABILITY_UNAVAILABLE', 'Discord ist gerade nicht erreichbar.');
  }
}

/** Fehlerantwort von Discord in eine verständliche Meldung (`what` = was nicht ging, z. B. „Nachricht löschen“). */
export async function ensureOk(r: Response, what: string, notFound = 'Nicht gefunden.'): Promise<void> {
  if (r.ok) return;
  let msg = '';
  try { msg = ((await r.json()) as { message?: string }).message ?? ''; } catch { msg = ''; }
  if (r.status === 403) throw new AppError('PERMISSION_DENIED', `${what} geht nicht: Dem Bot fehlt das Recht dazu, oder die Rolle des Bots steht zu tief.${msg ? ` (Discord: ${msg})` : ''}`);
  if (r.status === 404) throw new AppError('NOT_FOUND', notFound);
  if (r.status === 429) throw new AppError('RATE_LIMITED', 'Discord bremst gerade (Rate-Limit) – gleich nochmal.');
  if (r.status === 400) throw new AppError('VALIDATION_FAILED', `${what} geht nicht${msg ? `: ${msg}` : '.'}`);
  throw new AppError('CAPABILITY_UNAVAILABLE', `${what}: Discord antwortet mit ${r.status}.`);
}
