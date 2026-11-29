import { type AiConfig, type AiGenerateRequest } from './ai-provider';
/**
 * Gemeinsamer Ablauf für kurze KI-Hilfen im Dashboard (Lageassistent, Leitstelle): Anbieter prüfen, Tageslimit je Funktion,
 * Anfrage mit Zeitlimit und begrenzten Wiederholungen, Antwort serverseitig prüfen. Fehler werden zu verständlichen AppErrors.
 */
export declare class AiJsonRunner {
    private readonly label;
    private readonly limitEnv;
    private readonly defaultLimit;
    private calls;
    constructor(label: string, limitEnv: string, defaultLimit: number);
    limit(): number;
    usedToday(): number;
    state(): {
        available: boolean;
        reason: string | null;
        model: string;
        usedToday: number;
        dailyLimit: number;
    };
    /** Prüft Anbieter und Limit und zählt den Aufruf. Danach `run`. */
    reserve(): AiConfig;
    run<T>(c: AiConfig, req: AiGenerateRequest, parse: (text: string) => {
        ok: true;
        result: T;
    } | {
        ok: false;
        error: string;
    }): Promise<{
        result: T;
        model: string;
    }>;
}
/** JSON aus einer KI-Antwort lesen (auch wenn sie in ```json … ``` steht). */
export declare function parseJsonText(text: string): unknown;
