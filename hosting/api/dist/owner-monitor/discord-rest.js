"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.discord = discord;
exports.ensureOk = ensureOk;
const errors_1 = require("../common/errors");
const API = 'https://discord.com/api/v10';
/**
 * Aufruf der Discord-API mit dem Bot-Token. `reason` erscheint im Discord-Audit-Log des Servers.
 * Netzwerkfehler → verständlicher Fehler; die Antwort selbst prüft `ensureOk`.
 */
async function discord(token, method, path, body, reason) {
    if (!token)
        throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'DISCORD_TOKEN ist in der API nicht gesetzt.');
    try {
        return await fetch(`${API}${path}`, {
            method,
            headers: { authorization: `Bot ${token}`, ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...(reason ? { 'x-audit-log-reason': encodeURIComponent(reason.slice(0, 400)) } : {}) },
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: AbortSignal.timeout(10_000),
        });
    }
    catch {
        throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', 'Discord ist gerade nicht erreichbar.');
    }
}
/** Fehlerantwort von Discord in eine verständliche Meldung (`what` = was nicht ging, z. B. „Nachricht löschen“). */
async function ensureOk(r, what, notFound = 'Nicht gefunden.') {
    if (r.ok)
        return;
    let msg = '';
    try {
        msg = (await r.json()).message ?? '';
    }
    catch {
        msg = '';
    }
    if (r.status === 403)
        throw new errors_1.AppError('PERMISSION_DENIED', `${what} geht nicht: Dem Bot fehlt das Recht dazu, oder die Rolle des Bots steht zu tief.${msg ? ` (Discord: ${msg})` : ''}`);
    if (r.status === 404)
        throw new errors_1.AppError('NOT_FOUND', notFound);
    if (r.status === 429)
        throw new errors_1.AppError('RATE_LIMITED', 'Discord bremst gerade (Rate-Limit) – gleich nochmal.');
    if (r.status === 400)
        throw new errors_1.AppError('VALIDATION_FAILED', `${what} geht nicht${msg ? `: ${msg}` : '.'}`);
    throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', `${what}: Discord antwortet mit ${r.status}.`);
}
//# sourceMappingURL=discord-rest.js.map