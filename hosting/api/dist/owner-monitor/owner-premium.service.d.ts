import { type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { type PremiumGrant, type PremiumTier } from '@enrp/shared';
import { AuthorizationService } from '../authz/authorization.service';
import { AuditService, type Actor } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerMonitorService } from './owner-monitor.service';
import { type PremiumHistory } from './premium-store';
export interface BulkPremium {
    guildIds: string[];
    action: 'grant' | 'extend' | 'revoke';
    tier?: PremiumTier;
    days: number | null;
    note?: string | null;
}
export interface Banner {
    text: string;
    level: 'info' | 'warning' | 'danger';
    until: string | null;
    updatedAt: string;
}
/**
 * Server-Premium (nur Bot-Owner): Premium je Server vergeben/verlängern/entziehen (auch für viele auf einmal), Module nur für
 * Premium freigeben, Gutschein-Codes, Verlauf und eine Mitteilung in allen Dashboards. Server-Admins sehen nur ihren Stand
 * und lösen Codes ein. Ohne gesperrte Module ändert Premium an den Funktionen nichts.
 */
export declare class OwnerPremiumService implements OnModuleInit, OnModuleDestroy {
    private readonly prisma;
    private readonly authz;
    private readonly audit;
    private readonly owner;
    private bannerCache;
    private timer;
    private readonly env;
    private readonly log;
    constructor(prisma: PrismaService, authz: AuthorizationService, audit: AuditService, owner: OwnerMonitorService);
    /** Ablauf-Erinnerungen: kurz nach dem Start und dann stündlich (nicht in Tests). */
    onModuleInit(): void;
    onModuleDestroy(): void;
    private names;
    private save;
    /** Owner-Übersicht: alle Server mit Premium-Stand, gesperrte Module, Codes (ohne Klartext), Verlauf. */
    overview(): Promise<{
        servers: ({
            grant: PremiumGrant | null;
            state: import("@enrp/shared").PremiumState;
            soon: boolean;
            locked: string[];
            guildId: string;
            name: string;
            status: string;
            registeredAt: string;
            members: number;
            modulesOff: string[];
            registered: boolean;
        } | {
            grant: PremiumGrant | null;
            state: import("@enrp/shared").PremiumState;
            soon: boolean;
            locked: string[];
            guildId: string;
            name: string;
            status: string;
            registeredAt: null;
            members: number;
            modulesOff: never[];
            registered: boolean;
        })[];
        locked: Record<string, "premium" | "premium_plus">;
        trial: {
            days: number;
            tier: PremiumTier;
        };
        remind: boolean;
        trialsUsed: number;
        modules: {
            key: string;
            name: string;
            description: string;
        }[];
        codes: {
            id: string;
            hint: string;
            tier: PremiumTier;
            days: number | null;
            note: string | null;
            createdAt: string;
            usedAt: string | null;
            usedBy: string | null;
            usedByName: string | null;
        }[];
        history: PremiumHistory[];
        summary: {
            active: number;
            soon: number;
            expired: number;
            openCodes: number;
        };
    }>;
    /** Premium für mehrere Server auf einmal vergeben, verlängern oder entziehen. */
    bulk(b: BulkPremium): Promise<{
        results: {
            guildId: string;
            ok: boolean;
            message?: string;
        }[];
    }>;
    /** Testphase (Tage, 0 = aus; Stufe) und Ablauf-Erinnerungen. */
    setSettings(b: {
        trial: {
            days: number;
            tier: PremiumTier;
        };
        remind: boolean;
    }): Promise<{
        trial: {
            days: number;
            tier: PremiumTier;
        };
        remind: boolean;
    }>;
    /**
     * Erinnerungen an den Owner: 7 Tage und 1 Tag vor Ablauf sowie beim Ablauf – je Stufe und Ablaufdatum genau einmal
     * (übersteht Neustarts). Gibt die gemeldeten Server zurück; ohne Owner-ID oder Token wird nichts als gemeldet markiert.
     */
    remindTick(now?: Date): Promise<string[]>;
    /** Welche Module nur mit (welcher) Premium-Stufe laufen. Leer = alles frei. */
    setLocked(locked: Record<string, PremiumTier>): Promise<{
        locked: Record<string, "premium" | "premium_plus">;
    }>;
    /** Gutschein-Codes erzeugen. Der Klartext kommt nur in dieser Antwort vor. */
    createCodes(b: {
        tier: PremiumTier;
        days: number | null;
        count: number;
        note?: string | null;
    }): Promise<{
        codes: string[];
    }>;
    deleteCode(id: string): Promise<void>;
    /** Premium-Stand des gewählten Servers – sehen alle Mitglieder. */
    status(): Promise<{
        guildId: null;
        trial: null;
        state: import("@enrp/shared").PremiumState;
        tierLabel: null;
        locked: never[];
        lockedAll: {};
        banner: Banner | null;
        soon?: undefined;
    } | {
        guildId: string;
        trial: {
            available: boolean;
            used: boolean;
            days: number;
            tierLabel: string;
        };
        state: import("@enrp/shared").PremiumState;
        tierLabel: string | null;
        soon: boolean;
        locked: string[];
        lockedAll: {
            [k: string]: {
                tier: "premium" | "premium_plus";
                tierLabel: string;
                name: string;
            };
        };
        banner: Banner | null;
    }>;
    /** Code auf dem gewählten Server einlösen (Recht `modules.manage`): höhere Stufe gewinnt, die Tage werden angehängt. */
    redeem(actor: Actor, code: string): Promise<{
        state: import("@enrp/shared").PremiumState;
        tierLabel: string;
    }>;
    /** Testphase auf dem gewählten Server starten (Recht `modules.manage`): je Server nur einmal, nicht bei laufendem Premium. */
    startTrial(actor: Actor): Promise<{
        state: import("@enrp/shared").PremiumState;
        tierLabel: string;
    }>;
    banner(): Promise<Banner | null>;
    setBanner(b: Omit<Banner, 'updatedAt'> | null): Promise<{
        banner: {
            updatedAt: string;
            text: string;
            level: "info" | "warning" | "danger";
            until: string | null;
        } | null;
    }>;
    /** Für Tests: Zwischenspeicher leeren. */
    reset(): void;
}
