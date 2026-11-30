"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadEnv = loadEnv;
const zod_1 = require("zod");
const schema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().int().min(1).max(65535).default(3000),
    /** Vom Hosting-Panel zugewiesener Port (z. B. bot-hosting.net). Hat Vorrang vor `PORT`, damit ein altes `PORT=3000` die Domain nicht ins Leere zeigen lässt. */
    SERVER_PORT: zod_1.z.coerce.number().int().min(1).max(65535).optional(),
    /** Adresse, auf der die API lauscht. `0.0.0.0` = von außen erreichbar (nötig hinter dem Panel-Proxy); nie nur 127.0.0.1. */
    HOST: zod_1.z.string().min(1).default('0.0.0.0'),
    DATABASE_URL: zod_1.z.string().min(1),
    SESSION_SECRET: zod_1.z.string().min(16).default('dev-only-insecure-session-secret'),
    /** Swagger UI unter /api/docs. Standard: nur in Entwicklung (in Produktion würde es die API-Struktur öffentlich zeigen). */
    ENABLE_SWAGGER: zod_1.z.enum(['true', 'false']).optional(),
    /** Gemeinsames Geheimnis zwischen API und Discord-Bot (mind. 32 Zeichen). Leer = Bot-Zugang komplett deaktiviert. */
    BOT_API_TOKEN: zod_1.z.string().min(32).optional(),
    /** Session-Cookie nur über HTTPS senden. Standard: an in Produktion. Nur auf `false` setzen, wenn der Dienst ohne HTTPS-Proxy betrieben wird (dann sind Passwörter/Sessions im Klartext unterwegs!). */
    COOKIE_SECURE: zod_1.z.enum(['true', 'false']).optional(),
    /** Verzeichnis mit dem gebauten Web-Frontend; wenn gesetzt, liefert die API es selbst aus (Ein-Prozess-Betrieb). */
    WEB_DIST: zod_1.z.string().optional(),
    LOGIN_RATE_LIMIT: zod_1.z.coerce.number().int().positive().default(10),
    /** Allgemeines Anfragelimit pro Minute und IP. Die Oberfläche fragt viele Daten alle 5 s ab (eine Dashboard-Seite ≈ 180/min). */
    RATE_LIMIT: zod_1.z.coerce.number().int().positive().default(1200),
    SESSION_TTL_HOURS: zod_1.z.coerce.number().positive().default(12),
    WEB_ORIGIN: zod_1.z.string().default('http://localhost:5173'),
    STORAGE_DIR: zod_1.z.string().default('./uploads'),
    /** „Mit Discord anmelden“: OAuth2-Client-Secret aus dem Discord Developer Portal (OAuth2 → Client Secret). Leer = nur Passwort-Login. */
    DISCORD_CLIENT_SECRET: zod_1.z.string().min(8).optional(),
    /** Application/Client-ID; wird sonst aus DISCORD_TOKEN abgeleitet (gleiche Anwendung wie der Bot). */
    DISCORD_CLIENT_ID: zod_1.z.string().regex(/^\d{15,25}$/).optional(),
    /** „Mit Roblox anmelden“ (Roblox-Verifizierung): OAuth-App von create.roblox.com → Zugangsdaten. Geht auch im Dashboard. */
    ROBLOX_CLIENT_ID: zod_1.z.string().regex(/^\d{5,25}$/).optional(),
    ROBLOX_CLIENT_SECRET: zod_1.z.string().min(8).optional(),
    /** Bot-Token (für Server-Mitgliedschaft und Rollen beim Discord-Login). */
    DISCORD_TOKEN: zod_1.z.string().min(20).optional(),
    DISCORD_GUILD_ID: zod_1.z.string().optional(),
    /** Discord-IDs (Komma), die beim Discord-Login immer „System Administrator“ sind – damit sich der Besitzer nicht aussperrt. */
    ADMIN_DISCORD_IDS: zod_1.z.string().optional(),
    /** Owner-Seite (alle Kanäle + Nachrichten): NUR diese Discord-ID. Leer = Besitzer der Bot-Anwendung laut Discord. */
    BOT_OWNER_ID: zod_1.z.string().regex(/^\d{15,25}$/).optional(),
    /** Schlüssel für die Verschlüsselung der ER:LC-Server-Keys (mind. 32 Zeichen). Leer = abgeleitet aus SESSION_SECRET. */
    ERLC_SECRET_KEY: zod_1.z.string().min(32).optional(),
    /** Backup-Center: Schlüssel für die Verschlüsselung der Daten-Backups (64 Hex-Zeichen = 256 Bit). Leer = Backups unverschlüsselt (wird im Backup-Center deutlich angezeigt). */
    BACKUP_ENCRYPTION_KEY: zod_1.z.string().regex(/^[0-9a-fA-F]{64}$/, 'BACKUP_ENCRYPTION_KEY muss 64 Hex-Zeichen haben (openssl rand -hex 32)').optional(),
    /** `false` = ER:LC-Server nicht automatisch abrufen (z. B. Testsystem). */
    ERLC_POLLING: zod_1.z.enum(['true', 'false']).optional(),
});
function loadEnv(source = process.env) {
    // Leere Strings (z. B. aus docker-compose `${VAR:-}`) gelten als nicht gesetzt.
    const env = schema.parse(Object.fromEntries(Object.entries(source).filter(([, v]) => v !== '')));
    if (env.NODE_ENV === 'production' && env.SESSION_SECRET === 'dev-only-insecure-session-secret') {
        throw new Error('SESSION_SECRET must be set in production');
    }
    // Der Port des Panels gewinnt; danach gilt überall nur noch `env.PORT`
    return { ...env, PORT: env.SERVER_PORT ?? env.PORT };
}
//# sourceMappingURL=env.js.map