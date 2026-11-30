"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.feedReport = feedReport;
exports.startOwnerReporter = startOwnerReporter;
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
    let busy = false;
    let warned = false;
    const flush = async () => {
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
        flush, sendStatus,
        stop() { clearInterval(a); clearInterval(b); },
    };
}
//# sourceMappingURL=owner-report.js.map