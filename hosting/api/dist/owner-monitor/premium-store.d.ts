import type { PrismaClient } from '@prisma/client';
import { type PremiumGrant, type PremiumTier } from '@enrp/shared';
/** Gutschein: nur der SHA-256 des Codes wird gespeichert; den Klartext sieht der Owner einmal beim Erstellen. */
export interface PremiumCode {
    id: string;
    hash: string;
    hint: string;
    tier: PremiumTier;
    days: number | null;
    note: string | null;
    createdAt: string;
    usedAt: string | null;
    usedBy: string | null;
    usedByName: string | null;
}
export interface PremiumHistory {
    at: string;
    guildId: string;
    name: string;
    action: 'grant' | 'extend' | 'revoke' | 'redeem' | 'trial';
    tier: PremiumTier | null;
    expiresAt: string | null;
    note: string | null;
    by: string;
}
export interface PremiumData {
    servers: Record<string, PremiumGrant>;
    locked: Record<string, PremiumTier>;
    codes: PremiumCode[];
    history: PremiumHistory[];
    /** Testphase, die Server selbst einmal starten können (`days = 0` = aus) */
    trial: {
        days: number;
        tier: PremiumTier;
    };
    /** Server → Zeitpunkt der genutzten Testphase (bleibt auch nach Entzug: je Server nur einmal) */
    trials: Record<string, string>;
    /** Ablauf-Erinnerungen per Direktnachricht an den Owner */
    remind: boolean;
    /** Server → zuletzt gemeldete Stufe samt Ablaufdatum (`d7@2026-…`), damit nichts doppelt kommt */
    notified: Record<string, string>;
}
export declare const PREMIUM_KEY = "owner.premium";
type Db = Pick<PrismaClient, 'systemSetting'>;
/** Gespeicherten Stand lesen (5 s zwischengespeichert; ungültige Teile werden verworfen statt zu werfen). */
export declare function readPremium(db: Db, fresh?: boolean): Promise<PremiumData>;
export declare function writePremium(db: Db, data: PremiumData): Promise<void>;
export declare const invalidatePremium: () => void;
/** Module, die auf diesem Server mangels (ausreichendem) Premium gesperrt sind. */
export declare function premiumLockedFor(db: Db, guildId: string, now?: Date): Promise<string[]>;
export {};
