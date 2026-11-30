/**
 * Aufruf der Discord-API mit dem Bot-Token. `reason` erscheint im Discord-Audit-Log des Servers.
 * Netzwerkfehler → verständlicher Fehler; die Antwort selbst prüft `ensureOk`.
 */
export declare function discord(token: string | undefined, method: string, path: string, body?: unknown, reason?: string): Promise<Response>;
/** Fehlerantwort von Discord in eine verständliche Meldung (`what` = was nicht ging, z. B. „Nachricht löschen“). */
export declare function ensureOk(r: Response, what: string, notFound?: string): Promise<void>;
