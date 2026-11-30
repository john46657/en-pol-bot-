import { DiscordService } from '../discord/discord.service';
import { PrismaService } from '../prisma/prisma.service';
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
}
/**
 * Owner-Monitor: alle Kanäle der Bot-Server und deren Nachrichten. Ausschließlich für den Owner (globaler Systemadministrator);
 * die Nachrichten werden nicht gespeichert, sondern bei jedem Abruf direkt über den Bot-Token bei Discord gelesen.
 */
export declare class OwnerMonitorService {
    private readonly discord;
    private readonly prisma;
    private readonly env;
    private ownerCache;
    constructor(discord: DiscordService, prisma: PrismaService);
    /**
     * Discord-ID des Bot-Owners: `BOT_OWNER_ID` aus der .env, sonst der Besitzer der Bot-Anwendung laut Discord
     * (bei einem Entwickler-Team dessen Besitzer). Bewusst KEINE Rolle – auch Systemadministratoren kommen nicht rein.
     */
    ownerDiscordId(): Promise<string | null>;
    /** Ist dieser Benutzer (über sein verknüpftes Discord-Konto) der Bot-Owner? */
    isOwner(userId: string | null | undefined): Promise<boolean>;
    assertOwner(userId: string | null | undefined): Promise<void>;
    channels(): Promise<{
        guilds: OwnerGuild[];
        botReady: boolean;
    }>;
    /** Gehört der Kanal zu einem der Bot-Server? (keine beliebigen Kanal-IDs abfragen) */
    private known;
    messages(channelId: string, q: {
        before?: string;
        after?: string;
        limit: number;
    }): Promise<{
        guildId: string;
        channel: OwnerChannel;
        messages: OwnerMessage[];
        contentHidden: boolean;
    }>;
    private map;
}
