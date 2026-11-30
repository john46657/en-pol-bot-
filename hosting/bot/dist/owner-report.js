"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logLines = logLines;
exports.captureOutput = captureOutput;
exports.feedReport = feedReport;
exports.startOwnerReporter = startOwnerReporter;
const ANSI = /\u001b\[[0-9;]*m/g;
const levelOf = (t, err) => (/\b(error|failed|fehler|uncaught|unhandled)\b/i.test(t) ? 'error' : /\b(warn|warning|hinweis)\b/i.test(t) || err ? 'warn' : 'info');
/** Zeilen aus einer Ausgabe (geschwärzt) für die Owner-Konsole. */
function logLines(chunk, err, redact, at = new Date().toISOString()) {
    return redact(chunk.replace(ANSI, '')).split(/\r?\n/).map((t) => t.trimEnd()).filter(Boolean).map((t) => ({ at, level: levelOf(t, err), text: t.slice(0, 2000) }));
}
let captured = false;
/** stdout/stderr des Bots zusätzlich mitschneiden (Ausgabe bleibt unverändert). */
function captureOutput(onLines, redact) {
    if (captured)
        return;
    captured = true;
    for (const [err, stream] of [[false, process.stdout], [true, process.stderr]]) {
        const orig = stream.write.bind(stream);
        stream.write = ((chunk, ...rest) => {
            try {
                onLines(logLines(typeof chunk === 'string' ? chunk : Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk), err, redact));
            }
            catch { /* nie stören */ }
            return orig(chunk, ...rest);
        });
    }
}
function feedReport(m) {
    if (!m.guild)
        return null; // keine Direktnachrichten
    return {
        id: m.id, guildId: m.guild.id, guildName: m.guild.name.slice(0, 100), channelId: m.channel.id, channelName: (m.channel.name ?? m.channel.id).slice(0, 100),
        authorId: m.author.id, authorName: (m.member?.displayName ?? m.author.username).slice(0, 100), authorAvatar: m.author.displayAvatarURL({ size: 64 }) ?? null, bot: m.author.bot,
        content: m.content.slice(0, 2000), attachments: Math.min(m.attachments.size, 100), embeds: Math.min(m.embeds.length, 100), createdAt: m.createdAt.toISOString(),
    };
}
/**
 * Owner-Bereich: meldet neue Nachrichten gesammelt (alle 2 s) für den Live-Feed und alle 30 s den Laufzeitstatus.
 * Fällt die API aus, werden höchstens 200 Nachrichten zurückgehalten (ältere verworfen) – der Feed ist nur eine Live-Ansicht.
 */
function startOwnerReporter(api, status, log = console.log, timers = { flushMs: 2_000, statusMs: 30_000 }) {
    let queue = [];
    let logs = [];
    let busy = false;
    let warned = false;
    const flush = async () => {
        if (logs.length) {
            const batch = logs.slice(0, 500);
            logs = logs.slice(batch.length);
            // Logs bewusst ohne Wiederholung: lieber Zeilen verlieren als den Bot ausbremsen
            await api.service('PUT', '/bot/owner/logs', { lines: batch }).catch(() => undefined);
        }
        if (busy || !queue.length)
            return;
        busy = true;
        const batch = queue.slice(0, 200);
        try {
            await api.service('PUT', '/bot/owner/feed', { messages: batch });
            queue = queue.slice(batch.length);
            warned = false;
        }
        catch (e) {
            if (!warned)
                log(`owner feed: report failed (${e instanceof Error ? e.message : e})`);
            warned = true;
            queue = queue.slice(-200);
        }
        finally {
            busy = false;
        }
    };
    const sendStatus = () => void api.service('PUT', '/bot/owner/status', status()).catch(() => undefined);
    const a = setInterval(() => void flush(), timers.flushMs);
    a.unref?.();
    const b = setInterval(sendStatus, timers.statusMs);
    b.unref?.();
    setTimeout(sendStatus, 3_000).unref?.();
    return {
        push(m) { const r = feedReport(m); if (r) {
            queue.push(r);
            if (queue.length > 400)
                queue = queue.slice(-200);
        } },
        log(lines) { logs.push(...lines); if (logs.length > 1000)
            logs = logs.slice(-500); },
        flush, sendStatus,
        stop() { clearInterval(a); clearInterval(b); },
    };
}
//# sourceMappingURL=owner-report.js.map