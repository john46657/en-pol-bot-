/** Eine Log-Zeile für die Owner-Konsole. */
export interface LogLine { seq: number; at: string; source: 'api' | 'bot'; level: 'error' | 'warn' | 'info'; text: string }

const MAX = 2000;
const ANSI = /\u001b\[[0-9;]*m/g;
const DISCORD_TOKEN = /[\w-]{23,28}\.[\w-]{6,7}\.[\w-]{27,}/g;
const AUTH = /\b(Bot|Bearer|Basic)\s+[\w.+/=-]{16,}/g;
const ASSIGNMENT = /\b([A-Z0-9_]*(?:TOKEN|SECRET|PASSWORD|API_KEY|APIKEY|PRIVATE_KEY)[A-Z0-9_]*)\s*[=:]\s*\S+/gi;
const URL_PASSWORD = /(\w+:\/\/[^:\s/]+:)[^@\s]+@/g;
/** Umgebungsvariablen, deren Werte geheim sind. */
const SECRET_ENV = /TOKEN|SECRET|PASSWORD|KEY|DATABASE_URL|WEBHOOK/i;

let secrets: string[] = [];
export function refreshSecrets(env: NodeJS.ProcessEnv = process.env) {
  secrets = Object.entries(env).filter(([k, v]) => SECRET_ENV.test(k) && v && v.length >= 8).map(([, v]) => v!).sort((a, b) => b.length - a.length);
}

/** Geheimnisse (bekannte Werte + typische Muster) durch „[geschwärzt]“ ersetzen. */
export function redactLog(text: string): string {
  let out = text;
  for (const v of secrets) out = out.split(v).join('[geschwärzt]');
  return out.replace(DISCORD_TOKEN, '[geschwärzt]').replace(AUTH, '$1 [geschwärzt]').replace(ASSIGNMENT, '$1=[geschwärzt]').replace(URL_PASSWORD, '$1[geschwärzt]@');
}

const levelOf = (text: string, stream: 'out' | 'err'): LogLine['level'] =>
  /\b(error|fatal|failed|fehler|uncaught|unhandled)\b/i.test(text) ? 'error' : /\b(warn|warning|warnung|hinweis)\b/i.test(text) ? 'warn' : stream === 'err' ? 'warn' : 'info';

/** Ringpuffer der Log-Zeilen von API und Bot (nur im Speicher). */
export class LogBuffer {
  private lines: LogLine[] = [];
  private seq = 0;
  /** Geheime Werte aus der Umgebung sofort kennen – unabhängig davon, ob die Ausgabe mitgeschnitten wird. */
  constructor() { refreshSecrets(); }
  add(source: LogLine['source'], text: string, level?: LogLine['level'], at = new Date().toISOString(), stream: 'out' | 'err' = 'out') {
    for (const raw of redactLog(text.replace(ANSI, '')).split(/\r?\n/)) {
      const t = raw.trimEnd();
      if (!t) continue;
      this.lines.push({ seq: ++this.seq, at, source, level: level ?? levelOf(t, stream), text: t.slice(0, 2000) });
    }
    if (this.lines.length > MAX) this.lines = this.lines.slice(-MAX);
  }
  get(q: { after?: number; source?: LogLine['source']; level?: 'error' | 'warn'; limit: number }) {
    const ok = (l: LogLine) => (!q.after || l.seq > q.after) && (!q.source || l.source === q.source) && (!q.level || l.level === 'error' || (q.level === 'warn' && l.level === 'warn'));
    return { lines: this.lines.filter(ok).slice(-q.limit), lastSeq: this.seq };
  }
}

let installed = false;
/** Ausgaben der API (stdout/stderr) zusätzlich in den Puffer schreiben – die Konsole selbst bleibt unverändert. */
export function captureProcessOutput(buf: LogBuffer) {
  if (installed) return;
  installed = true;
  refreshSecrets();
  for (const [name, stream] of [['out', process.stdout], ['err', process.stderr]] as const) {
    const orig = stream.write.bind(stream) as (...a: unknown[]) => boolean;
    stream.write = ((chunk: unknown, ...rest: unknown[]) => {
      try { buf.add('api', typeof chunk === 'string' ? chunk : Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk), undefined, undefined, name); } catch { /* Logging darf nie stören */ }
      return orig(chunk, ...rest);
    }) as typeof stream.write;
  }
}
