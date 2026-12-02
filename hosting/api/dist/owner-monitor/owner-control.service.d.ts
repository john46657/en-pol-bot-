import type { OwnerControlState } from '@enrp/shared';
import { AuthorizationService } from '../authz/authorization.service';
import { DiscordService } from '../discord/discord.service';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerMonitorService } from './owner-monitor.service';
/**
 * Sperren & Wartung (nur Bot-Owner): Discord-Server und -Nutzer sperren, Wartungsmodus für den Bot.
 * Gesperrt heißt: API verweigert alles (zentral im AuthorizationService), der Bot antwortet nur noch mit einem Hinweis
 * und verlässt gesperrte Server. Der Owner selbst kann nie gesperrt werden.
 */
export declare class OwnerControlService {
    private readonly prisma;
    private readonly authz;
    private readonly owner;
    private readonly discord;
    constructor(prisma: PrismaService, authz: AuthorizationService, owner: OwnerMonitorService, discord: DiscordService);
    private save;
    get(): Promise<{
        blockedUsers: {
            account: {
                displayName: string;
                username: string;
            } | null;
            id: string;
            name: string | null;
            reason: string | null;
            at: string;
        }[];
        maintenance: {
            on: boolean;
            message: string;
            since: string | null;
        };
        blockedGuilds: import("./control-store").BlockEntry[];
    }>;
    setMaintenance(on: boolean, message: string): Promise<{
        on: boolean;
        message: string;
        since: string | null;
    }>;
    private guildName;
    block(kind: 'guild' | 'user', id: string, reason: string | null, name: string | null): Promise<{
        blockedUsers: {
            account: {
                displayName: string;
                username: string;
            } | null;
            id: string;
            name: string | null;
            reason: string | null;
            at: string;
        }[];
        maintenance: {
            on: boolean;
            message: string;
            since: string | null;
        };
        blockedGuilds: import("./control-store").BlockEntry[];
    }>;
    unblock(kind: 'guild' | 'user', id: string): Promise<{
        blockedUsers: {
            account: {
                displayName: string;
                username: string;
            } | null;
            id: string;
            name: string | null;
            reason: string | null;
            at: string;
        }[];
        maintenance: {
            on: boolean;
            message: string;
            since: string | null;
        };
        blockedGuilds: import("./control-store").BlockEntry[];
    }>;
    /** Für den Bot (alle 30 s): Owner-ID, Wartung, gesperrte Server und Nutzer. */
    botState(): Promise<OwnerControlState>;
}
