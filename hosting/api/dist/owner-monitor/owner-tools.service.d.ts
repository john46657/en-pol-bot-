import { OwnerMonitorService, type OwnerMessage } from './owner-monitor.service';
/** Discord-Kanaltypen, die angelegt werden können. */
declare const TYPE: {
    readonly text: 0;
    readonly voice: 2;
    readonly category: 4;
    readonly announcement: 5;
    readonly stage: 13;
    readonly forum: 15;
};
export type ChannelKind = keyof typeof TYPE;
export interface EmbedInput {
    title?: string;
    description?: string;
    url?: string;
    color?: number;
    image?: string;
    thumbnail?: string;
    footer?: string;
    author?: string;
    timestamp?: boolean;
}
/**
 * Owner-Bereich: Server-Struktur (Kanäle, Rollen), Senden (Embeds an mehrere Kanäle), Verlauf durchsuchen und aufräumen.
 * Alles direkt über die Discord-API mit dem Bot-Token, nur auf Servern/Kanälen des Bots.
 */
export declare class OwnerToolsService {
    private readonly owner;
    private readonly env;
    constructor(owner: OwnerMonitorService);
    private get token();
    structure(guildId: string): Promise<{
        channels: {
            id: string;
            name: string;
            kind: string;
            parentId: string | null;
            position: number;
            topic: string | null;
            slowmode: number;
            nsfw: boolean;
        }[];
        roles: {
            id: string;
            name: string;
            color: number;
            position: number;
            hoist: boolean;
            mentionable: boolean;
            managed: boolean;
        }[];
    }>;
    createChannel(guildId: string, b: {
        name: string;
        kind: ChannelKind;
        parentId?: string | null;
        topic?: string | null;
        slowmode?: number;
    }): Promise<{
        id: string;
        name: string;
    }>;
    private channelOf;
    updateChannel(guildId: string, channelId: string, b: {
        name?: string;
        topic?: string | null;
        slowmode?: number;
        parentId?: string | null;
        nsfw?: boolean;
    }): Promise<void>;
    deleteChannel(guildId: string, channelId: string): Promise<void>;
    private roleOf;
    createRole(guildId: string, b: {
        name: string;
        color?: number;
        hoist?: boolean;
        mentionable?: boolean;
    }): Promise<{
        id: string;
        name: string;
    }>;
    updateRole(guildId: string, roleId: string, b: {
        name?: string;
        color?: number;
        hoist?: boolean;
        mentionable?: boolean;
    }): Promise<void>;
    deleteRole(guildId: string, roleId: string): Promise<void>;
    /** Dieselbe Nachricht in mehrere Kanäle; Ergebnis je Kanal (ein Fehler hält die anderen nicht auf). */
    broadcast(b: {
        channelIds: string[];
        content?: string;
        embed?: EmbedInput | null;
        allowEveryone?: boolean;
    }): Promise<{
        sent: number;
        failed: number;
        results: {
            channelId: string;
            name: string;
            ok: boolean;
            error?: string;
            messageId?: string;
        }[];
    }>;
    /** Durchsucht die letzten `depth` Nachrichten (Discord bietet Bots keine Suche) nach Text und/oder Person. */
    search(channelId: string, q: {
        text?: string;
        author?: string;
        depth: number;
        hasAttachment?: boolean;
    }): Promise<{
        scanned: number;
        oldest: string | null;
        matches: OwnerMessage[];
    }>;
    /**
     * Ausgewählte Nachrichten löschen: jüngere als 14 Tage gesammelt (bis 100 je Aufruf), ältere einzeln (höchstens 50,
     * Discord bremst Einzel-Löschungen stark).
     */
    purge(channelId: string, ids: string[]): Promise<{
        deleted: number;
        skipped: number;
        errors: string[];
    }>;
}
export {};
