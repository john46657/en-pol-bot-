/** Eine Log-Zeile für die Owner-Konsole. */
export interface LogLine {
    seq: number;
    at: string;
    source: 'api' | 'bot';
    level: 'error' | 'warn' | 'info';
    text: string;
}
export declare function refreshSecrets(env?: NodeJS.ProcessEnv): void;
/** Geheimnisse (bekannte Werte + typische Muster) durch „[geschwärzt]“ ersetzen. */
export declare function redactLog(text: string): string;
/** Ringpuffer der Log-Zeilen von API und Bot (nur im Speicher). */
export declare class LogBuffer {
    private lines;
    private seq;
    /** Geheime Werte aus der Umgebung sofort kennen – unabhängig davon, ob die Ausgabe mitgeschnitten wird. */
    constructor();
    add(source: LogLine['source'], text: string, level?: LogLine['level'], at?: string, stream?: 'out' | 'err'): void;
    get(q: {
        after?: number;
        source?: LogLine['source'];
        level?: 'error' | 'warn';
        limit: number;
    }): {
        lines: LogLine[];
        lastSeq: number;
    };
}
/** Ausgaben der API (stdout/stderr) zusätzlich in den Puffer schreiben – die Konsole selbst bleibt unverändert. */
export declare function captureProcessOutput(buf: LogBuffer): void;
