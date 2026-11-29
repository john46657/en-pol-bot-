"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiJsonRunner = void 0;
exports.parseJsonText = parseJsonText;
const errors_1 = require("../../common/errors");
const ai_provider_1 = require("./ai-provider");
/**
 * Gemeinsamer Ablauf für kurze KI-Hilfen im Dashboard (Lageassistent, Leitstelle): Anbieter prüfen, Tageslimit je Funktion,
 * Anfrage mit Zeitlimit und begrenzten Wiederholungen, Antwort serverseitig prüfen. Fehler werden zu verständlichen AppErrors.
 */
class AiJsonRunner {
    label;
    limitEnv;
    defaultLimit;
    calls = [];
    constructor(label, limitEnv, defaultLimit) {
        this.label = label;
        this.limitEnv = limitEnv;
        this.defaultLimit = defaultLimit;
    }
    limit() { const n = Number(process.env[this.limitEnv]); return Number.isInteger(n) && n > 0 ? Math.min(n, 10_000) : this.defaultLimit; }
    usedToday() { this.calls = this.calls.filter((t) => t > Date.now() - 86_400_000); return this.calls.length; }
    state() {
        const c = (0, ai_provider_1.aiConfig)();
        const configured = !!(0, ai_provider_1.createAiProvider)(c);
        return { available: configured, reason: configured ? null : `Keine KI eingerichtet: Auf dem Server ist kein KI-Anbieter hinterlegt (z. B. ${(0, ai_provider_1.aiKeyHint)(c)}).`, model: c.model, usedToday: this.usedToday(), dailyLimit: this.limit() };
    }
    /** Prüft Anbieter und Limit und zählt den Aufruf. Danach `run`. */
    reserve() {
        const c = (0, ai_provider_1.aiConfig)();
        if (!(0, ai_provider_1.createAiProvider)(c))
            throw new errors_1.AppError('CAPABILITY_UNAVAILABLE', `Die ${this.label} ist nicht eingerichtet: Auf dem Server ist kein KI-Anbieter hinterlegt (z. B. ${(0, ai_provider_1.aiKeyHint)(c)}).`);
        if (this.usedToday() >= this.limit())
            throw new errors_1.AppError('RATE_LIMITED', `Das Tageslimit von ${this.limit()} Anfragen für die ${this.label} ist erreicht. Bitte später erneut versuchen.`);
        this.calls.push(Date.now());
        return c;
    }
    async run(c, req, parse) {
        const provider = (0, ai_provider_1.createAiProvider)(c);
        let lastErr;
        try {
            for (let attempt = 0; attempt <= c.maxRetries; attempt++) {
                if (attempt)
                    await new Promise((r) => setTimeout(r, Math.min(8_000, 1_500 * 2 ** (attempt - 1))));
                try {
                    const out = await provider.generate(req, AbortSignal.timeout(c.timeoutMs));
                    const parsed = parse(out.text);
                    if (parsed.ok)
                        return { result: parsed.result, model: out.model };
                    lastErr = new ai_provider_1.AiProviderError('BAD_RESPONSE', parsed.error, true);
                }
                catch (e) {
                    lastErr = e;
                    if (!(e instanceof ai_provider_1.AiProviderError) || !e.retryable)
                        break;
                }
            }
            throw lastErr;
        }
        catch (e) {
            if (e instanceof errors_1.AppError)
                throw e;
            const msg = e instanceof ai_provider_1.AiProviderError ? e.message.replace(/ Bitte die Bewerbung manuell prüfen\./, '') : `Unerwarteter Fehler bei der ${this.label}.`;
            throw new errors_1.AppError(e instanceof ai_provider_1.AiProviderError && e.kind === 'RATE_LIMIT' ? 'RATE_LIMITED' : 'CAPABILITY_UNAVAILABLE', msg, { kind: e instanceof ai_provider_1.AiProviderError ? e.kind : 'INTERNAL' });
        }
    }
}
exports.AiJsonRunner = AiJsonRunner;
/** JSON aus einer KI-Antwort lesen (auch wenn sie in ```json … ``` steht). */
function parseJsonText(text) {
    return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, ''));
}
//# sourceMappingURL=ai-json.js.map