import { OnModuleInit } from '@nestjs/common';
import { LogBuffer } from './log-capture';
/** Nachricht im Live-Feed (vom Bot gemeldet, nur im Speicher). */
export interface FeedMessage {
    seq: number;
    id: string;
    guildId: string;
    guildName: string;
    channelId: string;
    channelName: string;
    authorId: string;
    authorName: string;
    authorAvatar: string | null;
    bot: boolean;
    content: string;
    attachments: number;
    embeds: number;
    createdAt: string;
}
export type FeedInput = Omit<FeedMessage, 'seq'>;
/** Laufzeitstatus, den der Bot regelmäßig meldet. */
export interface BotStatusReport {
    ready: boolean;
    tag: string | null;
    id: string | null;
    avatar: string | null;
    wsPing: number;
    uptimeSec: number;
    guilds: number;
    intents: {
        content: boolean;
        members: boolean;
        presences: boolean;
    };
    presence: {
        status: string;
        activity: string;
        text: string | null;
        url: string | null;
    } | null;
    memoryMb: number;
    node: string;
    standalone: boolean;
}
/** Bot gilt als offline, wenn er sich so lange nicht gemeldet hat. */
export declare const BOT_STALE_MS = 90000;
/**
 * Flüchtige Owner-Daten: Live-Feed aller Nachrichten und Bot-Status. Bewusst nur im Speicher (kein Datenbank-Eintrag) –
 * nach einem Neustart der API ist der Feed leer.
 */
export declare class OwnerLiveService implements OnModuleInit {
    readonly logs: LogBuffer;
    /** In Tests nicht in stdout eingreifen. */
    onModuleInit(): void;
    private feed;
    private seq;
    private status;
    /** Statistik je Stunde (letzte 24 h): Stunde → Server → Zähler. Nur Zahlen und Namen, keine Inhalte. */
    private hours;
    private readonly startedAt;
    addMessages(list: FeedInput[]): void;
    /** Neueste zuerst; `after` = nur neuere als diese Laufnummer. */
    getFeed(q: {
        after?: number;
        guildId?: string;
        limit: number;
    }): {
        messages: FeedMessage[];
        lastSeq: number;
    };
    private count;
    /** Nachrichten je Stunde (24 Balken), aktivste Kanäle und Personen der letzten 24 h – seit dem Start der API. */
    stats(guildId?: string): {
        since: string;
        total: number;
        hours: {
            hour: string;
            count: number;
        }[];
        topChannels: {
            id: string;
            name: string;
            guildId: string;
            guildName: string;
            count: number;
        }[];
        topUsers: {
            id: string;
            name: string;
            avatar: string | null;
            bot: boolean;
            count: number;
        }[];
    };
    setStatus(report: BotStatusReport): void;
    getStatus(): {
        online: boolean;
        reportedAt: null;
        report: null;
    } | {
        online: boolean;
        reportedAt: string;
        report: BotStatusReport;
    };
}
