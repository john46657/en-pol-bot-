import { type PremiumConfig } from '@enrp/shared';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService, type Actor } from '../audit/audit.service';
import { AuthorizationService } from '../authz/authorization.service';
export interface CreateCodes {
    count: number;
    days: number | null;
    maxUses: number;
    validDays: number | null;
    note: string | null;
}
/**
 * Premium-Abo je Discord-Server: Konfiguration (Owner), Vergabe/Entzug (Owner), Codes (Owner erzeugt, Server-Admins lösen ein)
 * und der Status für das Dashboard/den Bot. Die eigentliche Sperre der Module macht der AuthorizationService.
 */
export declare class PremiumService {
    private readonly prisma;
    private readonly audit;
    private readonly authz;
    constructor(prisma: PrismaService, audit: AuditService, authz: AuthorizationService);
    config(): Promise<PremiumConfig>;
    setConfig(actor: Actor, input: Omit<PremiumConfig, 'extras' | 'freeLimits'> & Partial<Pick<PremiumConfig, 'extras' | 'freeLimits'>>): Promise<PremiumConfig>;
    overview(): Promise<{
        config: PremiumConfig;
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
    private codeView;
    private serverById;
    /** Premium vergeben bzw. verlängern (`days: null` = dauerhaft). Läuft Premium noch, wird ab dem bisherigen Ende verlängert. */
    grant(actor: Actor, serverId: string, days: number | null, note: string | null): Promise<{
        expiresAt: string | null;
        active: boolean;
    }>;
    /** Premium sofort beenden (Daten bleiben; Premium-Module sind danach gesperrt, falls die Sperre aktiv ist). */
    revoke(actor: Actor, serverId: string): Promise<{
        active: boolean;
    }>;
    /** Codes erzeugen. Klartext NUR in dieser Antwort – gespeichert wird der Hash. */
    createCodes(actor: Actor, b: CreateCodes): Promise<{
        codes: string[];
        duration: string;
        validUntil: string | null;
    }>;
    revokeCode(actor: Actor, id: string): Promise<{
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
    private serverByGuild;
    /** Premium-Status des gewählten Servers (für alle Mitglieder sichtbar). */
    status(actor: Actor, guildId: string | null): Promise<{
        guildId: string;
        server: string;
        active: boolean;
        permanent: boolean;
        expiresAt: string | null;
        daysLeft: number | null;
        /** Hinweis „läuft bald ab“ anzeigen? */
        expiringSoon: boolean;
        enforced: boolean;
        modules: {
            key: string;
            name: string;
            locked: boolean;
        }[];
        /** Extras nur mit Premium (je Extra: fehlt es diesem Server gerade?) */
        extras: {
            key: "ai_review" | "limits" | "branding" | "bot_profile" | "server_backup" | "no_footer";
            name: "KI-Bewerbungsprüfung" | "Höhere Grenzen" | "Eigenes Branding" | "Bot-Profil je Server" | "Server-Sicherungen" | "Ohne Werbe-Hinweis";
            description: "Automatische und manuelle KI-Einschätzung von Bewerbungen (Gemini, Groq …)" | "Mehr Ticket-Panels, Ticket-Arten und Embed-Builder-Vorlagen als ohne Premium" | "Eigener Anzeigename, Logo, Banner und Farben in Bot-Nachrichten (/setup → Branding)" | "Eigener Name und eigenes Profilbild des Bots auf dem Server (/botprofil)" | "Bot-Einstellungen sichern und wiederherstellen (/backup)" | "Ohne Premium steht unter Bot-Antworten ein kurzer Hinweis auf Premium";
            locked: boolean;
        }[];
        /** Grenzen ohne Premium (nur wenn das Extra „Höhere Grenzen“ gilt) */
        freeLimits: {
            key: string;
            label: string;
            max: any;
        }[];
        info: string | null;
        link: string | null;
    }>;
    /** Code auf dem Server einlösen (Recht `modules.manage` auf genau diesem Server). Sicher gegen gleichzeitiges Einlösen. */
    redeem(actor: Actor, guildId: string | null, raw: string): Promise<{
        ok: boolean;
        expiresAt: string | null;
        permanent: boolean;
        added: string;
    }>;
}
