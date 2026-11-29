import { AppError } from '../../common/errors';
import { aiConfig, aiKeyHint, AiProviderError, createAiProvider, type AiConfig, type AiGenerateRequest } from './ai-provider';

/**
 * Gemeinsamer Ablauf für kurze KI-Hilfen im Dashboard (Lageassistent, Leitstelle): Anbieter prüfen, Tageslimit je Funktion,
 * Anfrage mit Zeitlimit und begrenzten Wiederholungen, Antwort serverseitig prüfen. Fehler werden zu verständlichen AppErrors.
 */
export class AiJsonRunner {
  private calls: number[] = [];
  constructor(private readonly label: string, private readonly limitEnv: string, private readonly defaultLimit: number) {}

  limit() { const n = Number(process.env[this.limitEnv]); return Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : this.defaultLimit; }
  usedToday() { this.calls = this.calls.filter((t) => t > Date.now() - 86_400_000); return this.calls.length; }
  state() {
    const c = aiConfig();
    const configured = !!createAiProvider(c);
    return { available: configured, reason: configured ? null : `Keine KI eingerichtet: Auf dem Server ist kein KI-Anbieter hinterlegt (z. B. ${aiKeyHint(c)}).`, model: c.model, usedToday: this.usedToday(), dailyLimit: this.limit() };
  }

  /** Prüft Anbieter und Limit und zählt den Aufruf. Danach `run`. */
  reserve(): AiConfig {
    const c = aiConfig();
    if (!createAiProvider(c)) throw new AppError('CAPABILITY_UNAVAILABLE', `Die ${this.label} ist nicht eingerichtet: Auf dem Server ist kein KI-Anbieter hinterlegt (z. B. ${aiKeyHint(c)}).`);
    if (this.usedToday() >= this.limit()) throw new AppError('RATE_LIMITED', `Das Tageslimit von ${this.limit()} Anfragen für die ${this.label} ist erreicht. Bitte später erneut versuchen.`);
    this.calls.push(Date.now());
    return c;
  }

  async run<T>(c: AiConfig, req: AiGenerateRequest, parse: (text: string) => { ok: true; result: T } | { ok: false; error: string }): Promise<{ result: T; model: string }> {
    const provider = createAiProvider(c)!;
    let lastErr: unknown;
    try {
      for (let attempt = 0; attempt <= c.maxRetries; attempt++) {
        if (attempt) await new Promise((r) => setTimeout(r, Math.min(8_000, 1_500 * 2 ** (attempt - 1))));
        try {
          const out = await provider.generate(req, AbortSignal.timeout(c.timeoutMs));
          const parsed = parse(out.text);
          if (parsed.ok) return { result: parsed.result, model: out.model };
          lastErr = new AiProviderError('BAD_RESPONSE', parsed.error, true);
        } catch (e) {
          lastErr = e;
          if (!(e instanceof AiProviderError) || !e.retryable) break;
        }
      }
      throw lastErr;
    } catch (e) {
      if (e instanceof AppError) throw e;
      const msg = e instanceof AiProviderError ? e.message.replace(/ Bitte die Bewerbung manuell prüfen\./, '') : `Unerwarteter Fehler bei der ${this.label}.`;
      throw new AppError(e instanceof AiProviderError && e.kind === 'RATE_LIMIT' ? 'RATE_LIMITED' : 'CAPABILITY_UNAVAILABLE', msg, { kind: e instanceof AiProviderError ? e.kind : 'INTERNAL' });
    }
  }
}

/** JSON aus einer KI-Antwort lesen (auch wenn sie in ```json … ``` steht). */
export function parseJsonText(text: string): unknown {
  return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, ''));
}
