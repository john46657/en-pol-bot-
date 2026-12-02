import type { PrismaClient } from '@prisma/client';
export interface BlockEntry {
    id: string;
    name: string | null;
    reason: string | null;
    at: string;
}
export interface ControlData {
    maintenance: {
        on: boolean;
        message: string;
        since: string | null;
    };
    blockedGuilds: BlockEntry[];
    blockedUsers: BlockEntry[];
}
export declare const CONTROL_KEY = "owner.control";
type Db = Pick<PrismaClient, 'systemSetting'>;
/** Sperrliste + Wartungsmodus des Bot-Owners (5 s zwischengespeichert). */
export declare function readControl(db: Db, fresh?: boolean): Promise<ControlData>;
export declare function writeControl(db: Db, data: ControlData): Promise<void>;
export declare const invalidateControl: () => void;
export declare const isGuildBlocked: (db: Db, guildId: string) => Promise<boolean>;
export declare const isDiscordUserBlocked: (db: Db, discordId: string) => Promise<boolean>;
export {};
