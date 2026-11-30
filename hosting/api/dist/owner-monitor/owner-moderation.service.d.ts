import { DiscordService } from '../discord/discord.service';
import { OwnerMonitorService } from './owner-monitor.service';
export interface OwnerMember {
    id: string;
    username: string;
    name: string;
    avatar: string | null;
    bot: boolean;
    joinedAt: string;
    createdAt: string;
    roles: {
        id: string;
        name: string;
        color: number;
    }[];
    timeoutUntil: string | null;
    isGuildOwner: boolean;
}
/**
 * Owner-Bereich: Nachrichten verwalten und Moderation (Mitglieder, Bans, Rollen, Timeout, Direktnachricht, Server verlassen).
 * Alles direkt über die Discord-API mit dem Bot-Token; Grund (`reason`) landet im Discord-Audit-Log des Servers.
 */
export declare class OwnerModerationService {
    private readonly owner;
    private readonly d;
    private readonly env;
    constructor(owner: OwnerMonitorService, d: DiscordService);
    private get token();
    deleteMessage(channelId: string, messageId: string): Promise<void>;
    pin(channelId: string, messageId: string, pinned: boolean): Promise<void>;
    react(channelId: string, messageId: string, emoji: string, add: boolean): Promise<void>;
    /** Nur eigene Nachrichten des Bots lassen sich bearbeiten (Discord-Regel). */
    edit(channelId: string, messageId: string, content: string): Promise<void>;
    private guild;
    private guildOwnerId;
    private mapMember;
    /** Suche nach Name (leer = die ersten 100 Mitglieder; braucht dann den „Server Members“-Intent). */
    members(guildId: string, query: string): Promise<{
        members: OwnerMember[];
        roles: {
            id: string;
            name: string;
            color: number;
        }[];
    }>;
    member(guildId: string, userId: string): Promise<{
        member: null;
        banned: {
            user: {
                id: string;
                name: string;
                avatar: string | null;
            };
            reason: string | null;
        };
    } | {
        member: OwnerMember;
        banned: null;
    }>;
    private guardTarget;
    kick(guildId: string, userId: string, reason?: string): Promise<void>;
    ban(guildId: string, userId: string, o: {
        reason?: string;
        deleteHours: number;
    }): Promise<void>;
    unban(guildId: string, userId: string, reason?: string): Promise<void>;
    bans(guildId: string): Promise<{
        id: string;
        name: string;
        username: string;
        avatar: string | null;
        reason: string | null;
    }[]>;
    /** Timeout in Minuten (0 = aufheben). */
    timeout(guildId: string, userId: string, minutes: number, reason?: string): Promise<{
        until: string | null;
    }>;
    role(guildId: string, userId: string, roleId: string, add: boolean, reason?: string): Promise<void>;
    /** Direktnachricht als Bot. */
    dm(userId: string, content: string): Promise<void>;
    /** Bot verlässt einen Server. */
    leave(guildId: string): Promise<void>;
}
