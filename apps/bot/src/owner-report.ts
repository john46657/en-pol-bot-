import type { Api } from './api';

/** Nachricht für den Live-Feed im Owner-Bereich (nur Anzeige, die API hält sie nur im Speicher). */
export interface FeedReport {
  id: string; guildId: string; guildName: string; channelId: string; channelName: string;
  authorId: string; authorName: string; authorAvatar: string | null; bot: boolean;
  content: string; attachments: number; embeds: number; createdAt: string;
}
/** Minimale Sicht auf eine discord.js-Nachricht (in Tests von Hand gebaut). */
export interface FeedSource {
  id: string; content: string; createdAt: Date;
  guild: { id: string; name: string } | null;
  channel: { id: string; name?: string | null };
  author: { id: string; username: string; bot: boolean; displayAvatarURL(o?: { size?: number }): string };
  member?: { displayName: string } | null;
  attachments: { size: number }; embeds: unknown[];
}
export interface BotStatusReport {
  ready: boolean; tag: string | null; id: string | null; avatar: string | null; wsPing: number; uptimeSec: number; guilds: number;
  intents: { content: boolean; members: boolean; presences: boolean };
  presence: { status: string; activity: string; text: string | null; url: string | null } | null;
  memoryMb: number; node: string; standalone: boolean;
}

export interface LogReport { at: string; level: 'error' | 'warn' | 'info'; text: string }
const ANSI = /\u001b\[[0-9;]*m/g;
const levelOf = (t: string, err: boolean): LogReport['level'] => (/\b(error|failed|fehler|uncaught|unhandled)\b/i.test(t) ? 'error' : /\b(warn|warning|hinweis)\b/i.test(t) || err ? 'warn' : 'info');

/** Zeilen aus einer Ausgabe (geschwärzt) für die Owner-Konsole. */
export function logLines(chunk: string, err: boolean, redact: (t: string) => string, at = new Date().toISOString()): LogReport[] {
  return redact(chunk.replace(ANSI, '')).split(/\r?\n/).map((t) => t.trimEnd()).filter(Boolean).map((t) => ({ at, level: levelOf(t, err), text: t.slice(0, 2000) }));
}

let captured = false;
/** stdout/stderr des Bots zusätzlich mitschneiden (Ausgabe bleibt unverändert). */
export function captureOutput(onLines: (l: LogReport[]) => void, redact: (t: string) => string) {
  if (captured) return;
  captured = true;
  for (const [err, stream] of [[false, process.stdout], [true, process.stderr]] as const) {
    const orig = stream.write.bind(stream) as (...a: unknown[]) => boolean;
    stream.write = ((chunk: unknown, ...rest: unknown[]) => {
      try { onLines(logLines(typeof chunk === 'string' ? chunk : Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk), err, redact)); } catch { /* nie stören */ }
      return orig(chunk, ...rest);
    }) as typeof stream.write;
  }
}

export function feedReport(m: FeedSource): FeedReport | null {
  if (!m.guild) return null; // keine Direktnachrichten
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
export function startOwnerReporter(api: Api, status: () => BotStatusReport, log: (m: string) => void = console.log, timers = { flushMs: 2_000, statusMs: 30_000 }) {
  let queue: FeedReport[] = [];
  let logs: LogReport[] = [];
  let busy = false;
  let warned = false;
  const flush = async () => {
    if (logs.length) {
      const batch = logs.slice(0, 500);
      logs = logs.slice(batch.length);
      // Logs bewusst ohne Wiederholung: lieber Zeilen verlieren als den Bot ausbremsen
      await api.service('PUT', '/bot/owner/logs', { lines: batch }).catch(() => undefined);
    }
    if (busy || !queue.length) return;
    busy = true;
    const batch = queue.slice(0, 200);
    try {
      await api.service('PUT', '/bot/owner/feed', { messages: batch });
      queue = queue.slice(batch.length);
      warned = false;
    } catch (e) {
      if (!warned) log(`owner feed: report failed (${e instanceof Error ? e.message : e})`);
      warned = true;
      queue = queue.slice(-200);
    } finally { busy = false; }
  };
  const sendStatus = () => void api.service('PUT', '/bot/owner/status', status()).catch(() => undefined);
  const a = setInterval(() => void flush(), timers.flushMs); a.unref?.();
  const b = setInterval(sendStatus, timers.statusMs); b.unref?.();
  setTimeout(sendStatus, 3_000).unref?.();
  return {
    push(m: FeedSource) { const r = feedReport(m); if (r) { queue.push(r); if (queue.length > 400) queue = queue.slice(-200); } },
    log(lines: LogReport[]) { logs.push(...lines); if (logs.length > 1000) logs = logs.slice(-500); },
    flush, sendStatus,
    stop() { clearInterval(a); clearInterval(b); },
  };
}
