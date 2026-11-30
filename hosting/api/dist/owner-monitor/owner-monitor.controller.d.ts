import { z } from 'zod';
import type { Actor } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerLiveService } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';
declare const msgQ: z.ZodObject<{
    before: z.ZodOptional<z.ZodString>;
    after: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    before?: string | undefined;
    after?: string | undefined;
}, {
    before?: string | undefined;
    after?: string | undefined;
    limit?: number | undefined;
}>;
declare const sendBody: z.ZodObject<{
    content: z.ZodString;
    replyTo: z.ZodOptional<z.ZodString>;
    allowEveryone: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    content: string;
    replyTo?: string | undefined;
    allowEveryone?: boolean | undefined;
}, {
    content: string;
    replyTo?: string | undefined;
    allowEveryone?: boolean | undefined;
}>;
declare const feedQ: z.ZodObject<{
    after: z.ZodOptional<z.ZodNumber>;
    guildId: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    guildId?: string | undefined;
    after?: number | undefined;
}, {
    guildId?: string | undefined;
    after?: number | undefined;
    limit?: number | undefined;
}>;
declare const presenceBody: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    status: z.ZodEnum<["online", "idle", "dnd", "invisible"]>;
    activity: z.ZodEnum<["keine", "spielt", "streamt", "hoert", "schaut", "benutzerdefiniert", "wettkampf"]>;
    text: z.ZodNullable<z.ZodString>;
    url: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "online" | "idle" | "dnd" | "invisible";
    text: string | null;
    url: string | null;
    activity: "keine" | "spielt" | "streamt" | "hoert" | "schaut" | "benutzerdefiniert" | "wettkampf";
}, {
    status: "online" | "idle" | "dnd" | "invisible";
    text: string | null;
    url: string | null;
    activity: "keine" | "spielt" | "streamt" | "hoert" | "schaut" | "benutzerdefiniert" | "wettkampf";
}>, {
    status: "online" | "idle" | "dnd" | "invisible";
    text: string | null;
    url: string | null;
    activity: "keine" | "spielt" | "streamt" | "hoert" | "schaut" | "benutzerdefiniert" | "wettkampf";
}, {
    status: "online" | "idle" | "dnd" | "invisible";
    text: string | null;
    url: string | null;
    activity: "keine" | "spielt" | "streamt" | "hoert" | "schaut" | "benutzerdefiniert" | "wettkampf";
}>, {
    status: "online" | "idle" | "dnd" | "invisible";
    text: string | null;
    url: string | null;
    activity: "keine" | "spielt" | "streamt" | "hoert" | "schaut" | "benutzerdefiniert" | "wettkampf";
}, {
    status: "online" | "idle" | "dnd" | "invisible";
    text: string | null;
    url: string | null;
    activity: "keine" | "spielt" | "streamt" | "hoert" | "schaut" | "benutzerdefiniert" | "wettkampf";
}>;
/** Owner-Bereich: alle Kanäle, Live-Feed, Server, Bot. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Bot-Owner ist. */
export declare class OwnerMonitorController {
    private readonly s;
    private readonly live;
    private readonly prisma;
    constructor(s: OwnerMonitorService, live: OwnerLiveService, prisma: PrismaService);
    /** Darf ich die Owner-Seite sehen? (Menüpunkt nur dann einblenden) */
    me(a: Actor): Promise<{
        owner: boolean;
    }>;
    channels(a: Actor): Promise<{
        guilds: import("./owner-monitor.service").OwnerGuild[];
        botReady: boolean;
    }>;
    messages(a: Actor, id: string, q: z.infer<typeof msgQ>): Promise<{
        guildId: string;
        channel: import("./owner-monitor.service").OwnerChannel;
        messages: import("./owner-monitor.service").OwnerMessage[];
        contentHidden: boolean;
    }>;
    /** Als Bot schreiben. */
    send(a: Actor, id: string, b: z.infer<typeof sendBody>): Promise<import("./owner-monitor.service").OwnerMessage>;
    /** Live-Feed aller Kanäle (meldet der Bot; nur im Speicher). */
    feed(a: Actor, q: z.infer<typeof feedQ>): Promise<{
        messages: import("./owner-live.service").FeedMessage[];
        lastSeq: number;
    }>;
    servers(a: Actor): Promise<{
        servers: {
            id: string;
            name: string;
            icon: string | null;
            createdAt: string;
            members: number | null;
            online: number | null;
            ownerId: string | null;
            boostTier: number | null;
            textChannels: number;
            voiceChannels: number;
            threads: number;
            roles: number;
            noAccess: string[];
            reachable: boolean;
        }[];
        invite: string | null;
        bot: {
            online: boolean;
            reportedAt: null;
            report: null;
        } | {
            online: boolean;
            reportedAt: string;
            report: import("./owner-live.service").BotStatusReport;
        };
    }>;
    bot(a: Actor): Promise<{
        online: boolean;
        reportedAt: null;
        report: null;
    } | {
        online: boolean;
        reportedAt: string;
        report: import("./owner-live.service").BotStatusReport;
    }>;
    /** Status/Aktivität des Bots setzen (führt der Bot über die Auftragsschlange aus, bleibt nach Neustarts erhalten). */
    presence(a: Actor, b: z.infer<typeof presenceBody>): Promise<{
        queued: boolean;
    }>;
    /** Bot neu starten (beendet sich; das Hosting-Startskript startet ihn nach ~10 s neu). */
    restart(a: Actor): Promise<{
        queued: boolean;
    }>;
}
declare const feedBody: z.ZodObject<{
    messages: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        guildId: z.ZodString;
        guildName: z.ZodString;
        channelId: z.ZodString;
        channelName: z.ZodString;
        authorId: z.ZodString;
        authorName: z.ZodString;
        authorAvatar: z.ZodCatch<z.ZodNullable<z.ZodString>>;
        bot: z.ZodBoolean;
        content: z.ZodEffects<z.ZodString, string, string>;
        attachments: z.ZodNumber;
        embeds: z.ZodNumber;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        guildId: string;
        id: string;
        createdAt: string;
        authorId: string;
        attachments: number;
        content: string;
        channelId: string;
        channelName: string;
        guildName: string;
        authorName: string;
        authorAvatar: string | null;
        embeds: number;
        bot: boolean;
    }, {
        guildId: string;
        id: string;
        createdAt: string;
        authorId: string;
        attachments: number;
        content: string;
        channelId: string;
        channelName: string;
        guildName: string;
        authorName: string;
        embeds: number;
        bot: boolean;
        authorAvatar?: unknown;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    messages: {
        guildId: string;
        id: string;
        createdAt: string;
        authorId: string;
        attachments: number;
        content: string;
        channelId: string;
        channelName: string;
        guildName: string;
        authorName: string;
        authorAvatar: string | null;
        embeds: number;
        bot: boolean;
    }[];
}, {
    messages: {
        guildId: string;
        id: string;
        createdAt: string;
        authorId: string;
        attachments: number;
        content: string;
        channelId: string;
        channelName: string;
        guildName: string;
        authorName: string;
        embeds: number;
        bot: boolean;
        authorAvatar?: unknown;
    }[];
}>;
declare const statusBody: z.ZodObject<{
    ready: z.ZodBoolean;
    tag: z.ZodNullable<z.ZodString>;
    id: z.ZodNullable<z.ZodString>;
    avatar: z.ZodCatch<z.ZodNullable<z.ZodString>>;
    wsPing: z.ZodCatch<z.ZodNumber>;
    uptimeSec: z.ZodNumber;
    guilds: z.ZodNumber;
    intents: z.ZodObject<{
        content: z.ZodBoolean;
        members: z.ZodBoolean;
        presences: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        content: boolean;
        members: boolean;
        presences: boolean;
    }, {
        content: boolean;
        members: boolean;
        presences: boolean;
    }>;
    presence: z.ZodCatch<z.ZodNullable<z.ZodObject<{
        status: z.ZodString;
        activity: z.ZodString;
        text: z.ZodNullable<z.ZodString>;
        url: z.ZodNullable<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: string;
        text: string | null;
        url: string | null;
        activity: string;
    }, {
        status: string;
        text: string | null;
        url: string | null;
        activity: string;
    }>>>;
    memoryMb: z.ZodNumber;
    node: z.ZodString;
    standalone: z.ZodCatch<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string | null;
    presence: {
        status: string;
        text: string | null;
        url: string | null;
        activity: string;
    } | null;
    avatar: string | null;
    guilds: number;
    tag: string | null;
    ready: boolean;
    wsPing: number;
    uptimeSec: number;
    intents: {
        content: boolean;
        members: boolean;
        presences: boolean;
    };
    memoryMb: number;
    node: string;
    standalone: boolean;
}, {
    id: string | null;
    guilds: number;
    tag: string | null;
    ready: boolean;
    uptimeSec: number;
    intents: {
        content: boolean;
        members: boolean;
        presences: boolean;
    };
    memoryMb: number;
    node: string;
    presence?: unknown;
    avatar?: unknown;
    wsPing?: unknown;
    standalone?: unknown;
}>;
/** Dienst-Endpunkte des Bots für den Owner-Bereich (Header `Authorization: Bot <BOT_API_TOKEN>`). */
export declare class OwnerBotController {
    private readonly live;
    constructor(live: OwnerLiveService);
    feed(b: z.infer<typeof feedBody>): void;
    status(b: z.infer<typeof statusBody>): void;
}
export {};
