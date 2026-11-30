import { PrismaService } from '../prisma/prisma.service';
import type { FeedInput } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';
export interface AlertSettings {
    keywords: string[];
    mentions: boolean;
    dm: boolean;
    ignoreBots: boolean;
}
export declare const DEFAULT_ALERTS: AlertSettings;
export interface Alert {
    seq: number;
    at: string;
    reason: string;
    message: FeedInput;
}
/**
 * Stichwort-Alarm: neue Nachrichten aus dem Live-Feed werden gegen die Stichwörter (und Erwähnungen des Owners) geprüft.
 * Treffer → Liste im Owner-Bereich (nur im Speicher) und optional Direktnachricht an den Owner. Gespeichert werden nur die Einstellungen.
 */
export declare class OwnerAlertsService {
    private readonly prisma;
    private readonly owner;
    private readonly env;
    private readonly log;
    private alerts;
    private seq;
    private cache;
    private dmTimes;
    constructor(prisma: PrismaService, owner: OwnerMonitorService);
    settings(): Promise<AlertSettings>;
    save(s: AlertSettings): Promise<{
        keywords: string[];
        mentions: boolean;
        dm: boolean;
        ignoreBots: boolean;
    }>;
    /** Grund des Treffers oder `null`. Stichwörter als ganze Wörter, Groß-/Kleinschreibung egal; `*` am Ende = Wortanfang. */
    match(m: FeedInput, s: AlertSettings, ownerId: string | null): string | null;
    check(list: FeedInput[]): Promise<void>;
    private dm;
    list(after?: number): {
        alerts: Alert[];
        lastSeq: number;
    };
    clear(): void;
}
