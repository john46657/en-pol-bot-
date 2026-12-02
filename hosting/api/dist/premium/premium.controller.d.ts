import { z } from 'zod';
import type { Actor } from '../audit/audit.service';
import { OwnerMonitorService } from '../owner-monitor/owner-monitor.service';
import { PremiumService } from './premium.service';
declare const configBody: z.ZodObject<{
    enabled: z.ZodBoolean;
    modules: z.ZodArray<z.ZodString, "many">;
    info: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string | null, string | null | undefined>;
    link: z.ZodEffects<z.ZodUnion<[z.ZodOptional<z.ZodNullable<z.ZodString>>, z.ZodLiteral<"">]>, string | null, string | null | undefined>;
    remindDays: z.ZodNumber;
    extras: z.ZodOptional<z.ZodEffects<z.ZodArray<z.ZodEffects<z.ZodString, "ai_review" | "limits" | "branding" | "bot_profile" | "server_backup" | "no_footer", string>, "many">, ("ai_review" | "limits" | "branding" | "bot_profile" | "server_backup" | "no_footer")[], string[]>>;
    freeLimits: z.ZodOptional<z.ZodObject<{
        ticketPanels: z.ZodNumber;
        ticketCategories: z.ZodNumber;
        mbTemplates: z.ZodNumber;
    }, "strict", z.ZodTypeAny, {
        ticketPanels: number;
        ticketCategories: number;
        mbTemplates: number;
    }, {
        ticketPanels: number;
        ticketCategories: number;
        mbTemplates: number;
    }>>;
}, "strict", z.ZodTypeAny, {
    link: string | null;
    info: string | null;
    modules: string[];
    enabled: boolean;
    remindDays: number;
    extras?: ("ai_review" | "limits" | "branding" | "bot_profile" | "server_backup" | "no_footer")[] | undefined;
    freeLimits?: {
        ticketPanels: number;
        ticketCategories: number;
        mbTemplates: number;
    } | undefined;
}, {
    modules: string[];
    enabled: boolean;
    remindDays: number;
    link?: string | null | undefined;
    info?: string | null | undefined;
    extras?: string[] | undefined;
    freeLimits?: {
        ticketPanels: number;
        ticketCategories: number;
        mbTemplates: number;
    } | undefined;
}>;
declare const grantBody: z.ZodObject<{
    days: z.ZodNullable<z.ZodNumber>;
    note: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string | null, string | null | undefined>;
}, "strict", z.ZodTypeAny, {
    note: string | null;
    days: number | null;
}, {
    days: number | null;
    note?: string | null | undefined;
}>;
declare const codesBody: z.ZodObject<{
    count: z.ZodNumber;
    days: z.ZodNullable<z.ZodNumber>;
    maxUses: z.ZodNumber;
    validDays: z.ZodNullable<z.ZodNumber>;
    note: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string | null, string | null | undefined>;
}, "strict", z.ZodTypeAny, {
    count: number;
    validDays: number | null;
    note: string | null;
    days: number | null;
    maxUses: number;
}, {
    count: number;
    validDays: number | null;
    days: number | null;
    maxUses: number;
    note?: string | null | undefined;
}>;
declare const redeemBody: z.ZodObject<{
    code: z.ZodString;
    guildId: z.ZodOptional<z.ZodString>;
}, "strict", z.ZodTypeAny, {
    code: string;
    guildId?: string | undefined;
}, {
    code: string;
    guildId?: string | undefined;
}>;
declare const statusQ: z.ZodObject<{
    guildId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    guildId?: string | undefined;
}, {
    guildId?: string | undefined;
}>;
/** Owner-Bereich → Premium: Konfiguration, Vergabe je Server, Codes. Jeder Endpunkt prüft, dass der Aufrufer der Bot-Owner ist (sonst 404). */
export declare class OwnerPremiumController {
    private readonly s;
    private readonly owner;
    constructor(s: PremiumService, owner: OwnerMonitorService);
    overview(a: Actor): Promise<{
        config: import("@enrp/shared").PremiumConfig;
        eligibleModules: {
            key: string;
            name: string;
        }[];
        extras: readonly [{
            readonly key: "ai_review";
            readonly name: "KI-Bewerbungspr\u00FCfung";
            readonly description: "Automatische und manuelle KI-Einsch\u00E4tzung von Bewerbungen (Gemini, Groq \u2026)";
        }, {
            readonly key: "limits";
            readonly name: "H\u00F6here Grenzen";
            readonly description: "Mehr Ticket-Panels, Ticket-Arten und Embed-Builder-Vorlagen als ohne Premium";
        }, {
            readonly key: "branding";
            readonly name: "Eigenes Branding";
            readonly description: "Eigener Anzeigename, Logo, Banner und Farben in Bot-Nachrichten (/setup \u2192 Branding)";
        }, {
            readonly key: "bot_profile";
            readonly name: "Bot-Profil je Server";
            readonly description: "Eigener Name und eigenes Profilbild des Bots auf dem Server (/botprofil)";
        }, {
            readonly key: "server_backup";
            readonly name: "Server-Sicherungen";
            readonly description: "Bot-Einstellungen sichern und wiederherstellen (/backup)";
        }, {
            readonly key: "no_footer";
            readonly name: "Ohne Werbe-Hinweis";
            readonly description: "Ohne Premium steht unter Bot-Antworten ein kurzer Hinweis auf Premium";
        }];
        limitLabels: Record<keyof import("@enrp/shared").PremiumFreeLimits, string>;
        servers: {
            id: string;
            guildId: string;
            name: string;
            status: string;
            active: boolean;
            expiresAt: string | null;
            hadPremium: boolean;
            permanent: boolean;
            daysLeft: number | null;
            source: string | null;
            note: string | null;
        }[];
        codes: {
            id: string;
            code: string;
            days: number | null;
            duration: string;
            maxUses: number;
            uses: number;
            validUntil: string | null;
            note: string | null;
            createdAt: string;
            state: string;
        }[];
        redemptions: {
            id: string;
            at: string;
            server: string;
            guildId: string;
            code: string;
            afterUntil: string | null;
        }[];
    }>;
    config(a: Actor, b: z.infer<typeof configBody>): Promise<import("@enrp/shared").PremiumConfig>;
    grant(a: Actor, id: string, b: z.infer<typeof grantBody>): Promise<{
        expiresAt: string | null;
        active: boolean;
    }>;
    revoke(a: Actor, id: string): Promise<{
        active: boolean;
    }>;
    codes(a: Actor, b: z.infer<typeof codesBody>): Promise<{
        codes: string[];
        duration: string;
        validUntil: string | null;
    }>;
    revokeCode(a: Actor, id: string): Promise<{
        id: string;
        code: string;
        days: number | null;
        duration: string;
        maxUses: number;
        uses: number;
        validUntil: string | null;
        note: string | null;
        createdAt: string;
        state: string;
    }>;
}
/**
 * Premium eines Servers (Header `X-Guild-Id` bzw. `guildId` ohne gewählten Server; auch vom Bot): Status für Mitglieder,
 * Einlösen mit `modules.manage` – beides prüft der Service gegen GENAU diesen Server.
 */
export declare class PremiumController {
    private readonly s;
    constructor(s: PremiumService);
    status(a: Actor, q: z.infer<typeof statusQ>): Promise<{
        guildId: string;
        server: string;
        active: boolean;
        permanent: boolean;
        expiresAt: string | null;
        daysLeft: number | null;
        expiringSoon: boolean;
        enforced: boolean;
        modules: {
            key: string;
            name: string;
            locked: boolean;
        }[];
        extras: {
            key: "ai_review" | "limits" | "branding" | "bot_profile" | "server_backup" | "no_footer";
            name: "KI-Bewerbungsprüfung" | "Höhere Grenzen" | "Eigenes Branding" | "Bot-Profil je Server" | "Server-Sicherungen" | "Ohne Werbe-Hinweis";
            description: "Automatische und manuelle KI-Einschätzung von Bewerbungen (Gemini, Groq …)" | "Mehr Ticket-Panels, Ticket-Arten und Embed-Builder-Vorlagen als ohne Premium" | "Eigener Anzeigename, Logo, Banner und Farben in Bot-Nachrichten (/setup → Branding)" | "Eigener Name und eigenes Profilbild des Bots auf dem Server (/botprofil)" | "Bot-Einstellungen sichern und wiederherstellen (/backup)" | "Ohne Premium steht unter Bot-Antworten ein kurzer Hinweis auf Premium";
            locked: boolean;
        }[];
        freeLimits: {
            key: string;
            label: string;
            max: any;
        }[];
        info: string | null;
        link: string | null;
    }>;
    redeem(a: Actor, b: z.infer<typeof redeemBody>): Promise<{
        ok: boolean;
        expiresAt: string | null;
        permanent: boolean;
        added: string;
    }>;
}
export {};
