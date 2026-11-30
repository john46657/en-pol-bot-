import { DiscordService } from '../discord/discord.service';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerLiveService } from './owner-live.service';
export interface OwnerChannel {
    id: string;
    name: string;
    kind: 'text' | 'voice' | 'thread';
    parentId: string | null;
    parentName: string | null;
    position: number;
    canView: boolean | null;
}
export interface OwnerGuild {
    id: string;
    name: string;
    icon: string | null;
    channels: OwnerChannel[];
}
export interface OwnerMessage {
    id: string;
    channelId: string;
    content: string;
    createdAt: string;
    editedAt: string | null;
    pinned: boolean;
    author: {
        id: string;
        name: string;
        username: string;
        avatar: string | null;
        bot: boolean;
    };
    attachments: {
        id: string;
        name: string;
        url: string;
        contentType: string | null;
        size: number;
    }[];
    embeds: {
        title: string | null;
        description: string | null;
        url: string | null;
        color: number | null;
        image: string | null;
    }[];
    stickers: string[];
    replyTo: {
        id: string;
        author: string;
        content: string;
    } | null;
    system: boolean;
    reactions: {
        emoji: string;
        label: string;
        count: number;
        me: boolean;
    }[];
}
/**
 * Owner-Monitor: alle Kanäle der Bot-Server und deren Nachrichten. Ausschließlich für den Owner (globaler Systemadministrator);
 * die Nachrichten werden nicht gespeichert, sondern bei jedem Abruf direkt über den Bot-Token bei Discord gelesen.
 */
export declare class OwnerMonitorService {
    private readonly discord;
    private readonly prisma;
    private readonly live;
    private readonly env;
    private ownerCache;
    constructor(discord: DiscordService, prisma: PrismaService, live: OwnerLiveService);
    /**
     * Discord-ID des Bot-Owners: `BOT_OWNER_ID` aus der .env, sonst der Besitzer der Bot-Anwendung laut Discord
     * (bei einem Entwickler-Team dessen Besitzer). Bewusst KEINE Rolle – auch Systemadministratoren kommen nicht rein.
     */
    ownerDiscordId(): Promise<string | null>;
    /** Bot-Anwendung laut Discord (Besitzer + Anwendungs-ID), 10 Minuten zwischengespeichert. */
    private application;
    /** Ist dieser Benutzer (über sein verknüpftes Discord-Konto) der Bot-Owner? */
    isOwner(userId: string | null | undefined): Promise<boolean>;
    assertOwner(userId: string | null | undefined): Promise<void>;
    channels(): Promise<{
        guilds: OwnerGuild[];
        botReady: boolean;
    }>;
    /** Gehört der Kanal zu einem der Bot-Server? (keine beliebigen Kanal-IDs abfragen) */
    /** Benutzer-ID des Bots (= Anwendungs-ID). */
    botUserId(): Promise<string | null>;
    knownChannel(channelId: string): Promise<{
        guild: OwnerGuild;
        channel: OwnerChannel;
    }>;
    /**
     * Gehört der Kanal zu einem der Bot-Server? Gerade erst angelegte Kanäle meldet der Bot erst mit der nächsten Server-Liste –
     * dann wird bei Discord nachgefragt, ob der Kanal auf einem bekannten Server liegt.
     */
    private known;
    /** Ist das ein Server des Bots? */
    knownGuild(guildId: string): Promise<OwnerGuild>;
    /** Rohe Nachrichten seitenweise (neueste zuerst) – für Suche und Aufräumen. Höchstens `depth` Stück. */
    scan(channelId: string, depth: number): Promise<OwnerMessage[]>;
    messages(channelId: string, q: {
        before?: string;
        after?: string;
        limit: number;
    }): Promise<{
        guildId: string;
        channel: OwnerChannel;
        messages: OwnerMessage[];
        contentHidden: boolean;
        botId: string | null;
    }>;
    /** Als Bot in einen Kanal schreiben (direkt über die Discord-API). @everyone/@here nur, wenn ausdrücklich erlaubt. */
    send(channelId: string, b: {
        content: string;
        replyTo?: string;
        allowEveryone?: boolean;
    }): Promise<OwnerMessage>;
    /** Server-Übersicht: gemeldete Server + Mitgliederzahlen von Discord + Einladungslink des Bots. */
    servers(): Promise<{
        servers: {
            id: string;
            name: string;
            icon: string | null;
            createdAt: string;
            members: number | null;
            online: number | null;
            ownerId: string | null;
            boostTier: number | null;
            textChannels: number;
            voiceChannels: number;
            threads: number;
            roles: number;
            noAccess: string[];
            reachable: boolean;
        }[];
        invite: string | null;
        bot: {
            online: boolean;
            reportedAt: null;
            report: null;
        } | {
            online: boolean;
            reportedAt: string;
            report: import("./owner-live.service").BotStatusReport;
        };
    }>;
    private map;
}
