import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AuthService } from './auth.service';
import { DiscordAccessService } from '../authz/discord-access.service';
import { PermissionService } from '../authz/permission.service';
/** Kein gültiger Passwort-Hash → mit Passwort nicht anmeldbar (nur Discord). */
export declare const DISCORD_ONLY_PASSWORD = "!discord-login-only";
export { DEFAULT_DISCORD_LOGIN, type DiscordLoginSettings } from '../authz/discord-access.service';
/** Fehlercodes für die Login-Seite (`/login?discord=<code>`). */
export type DiscordLoginError = 'disabled' | 'state' | 'failed' | 'no_account' | 'not_member' | 'cannot_verify' | 'inactive' | 'taken' | 'no_team_role' | 'install_failed';
export declare class DiscordLoginFailure extends Error {
    readonly code: DiscordLoginError;
    constructor(code: DiscordLoginError);
}
/** Discord-Server des Benutzers, die er verwalten darf (Besitzer, Administrator oder „Server verwalten“). */
export interface ManagedGuild {
    id: string;
    name: string;
    icon: string | null;
}
/**
 * „Mit Discord anmelden“ (OAuth2, Scope `identify`) – wie bei Dyno & Co.
 * Zustand liegt serverseitig (das Session-Cookie ist SameSite=strict und kommt beim Rücksprung von Discord nicht mit);
 * zusätzlich bindet ein SameSite=lax-Cookie den Vorgang an den Browser (Schutz vor Login-CSRF).
 * Server-Mitgliedschaft und Rollen werden mit dem Bot-Token geprüft.
 */
export declare class DiscordOAuthService {
    private readonly prisma;
    private readonly audit;
    private readonly auth;
    private readonly access;
    private readonly perms;
    private readonly env;
    private readonly pending;
    private readonly log;
    constructor(prisma: PrismaService, audit: AuditService, auth: AuthService, access: DiscordAccessService, perms: PermissionService);
    clientId(): string | null;
    enabled(): boolean;
    /** Link zum Einladen des Bots auf einen Server – mit Administrator-Rechten (so gewünscht; deckt Tickets, Rollen, Threads ab). */
    inviteUrl(): string | null;
    /** Passwort-Login nur, solange Discord-Login nicht eingerichtet ist – oder im Notfall mit PASSWORD_LOGIN=true. */
    passwordLoginAllowed(): boolean;
    private isAdminId;
    redirectUri(): string;
    /** Schritt 1: Adresse bei Discord + Browser-Bindung. */
    start(mode: 'login' | 'link' | 'install', userId?: string, guildId?: string): {
        url: string;
        browser: string;
    };
    /** Schritt 2: Rücksprung von Discord. Liefert eine neue Session (Login) oder verknüpft das Konto (Link). */
    callback(code: string | undefined, state: string | undefined, browser: string | undefined, meta: {
        ip?: string;
        userAgent?: string;
        requestId?: string;
    }): Promise<{
        kind: "installed";
        guildId: string | null;
        guildName: string | null;
        userId: string | null;
    } | {
        kind: "linked";
        guildId?: undefined;
        guildName?: undefined;
        userId?: undefined;
    } | {
        token: string;
        expiresAt: Date;
        user: {
            id: string;
            username: string;
            displayName: string;
            robloxUserId: string | null;
            robloxUsername: string | null;
            roles: string[];
            permissions: import("@enrp/shared").PermissionKey[];
            lastLogin: Date | null;
            twoFactor: boolean;
            guildId: string | null;
            servers: string[];
            globalAdmin: boolean;
            modulesOff: string[];
            modulesPremium: string[];
            serverBlocked: boolean;
            serverDisabled: boolean;
        };
        kind: "login";
        guildId?: undefined;
        guildName?: undefined;
        userId?: undefined;
    }>;
    /** Code bei Discord einlösen (Login und Bot-Einladung). */
    private exchange;
    private discordUser;
    /** Eigene Discord-Server mit Verwaltungsrecht (nur Anzeige; fehlt der Scope oder klappt es nicht: `null`, Login geht trotzdem). */
    private managedGuilds;
    private createUser;
    /**
     * Bot wurde über das Dashboard eingeladen: hat das ein globaler Systemadministrator getan, ist der Server sofort registriert
     * und aktiv (eigene Startrollen ohne Zuweisungen, eigene Akten). Sonst bleibt er deaktiviert, bis ein globaler
     * Systemadministrator ihn freischaltet – so kann niemand ungefragt einen Server ins System holen.
     */
    activateInstalled(userId: string, guildId: string, name: string | null): Promise<boolean>;
    private ensureAdmin;
}
