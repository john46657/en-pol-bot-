import { z } from 'zod';
import type { Actor } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { OwnerLiveService } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';
import { OwnerModerationService } from './owner-moderation.service';
import { OwnerToolsService } from './owner-tools.service';
import { OwnerAlertsService } from './owner-alerts.service';
import { OwnerPremiumService } from './owner-premium.service';
import { OwnerControlService } from './owner-control.service';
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
declare const pinBody: z.ZodObject<{
    pinned: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    pinned: boolean;
}, {
    pinned: boolean;
}>;
declare const reactBody: z.ZodObject<{
    emoji: z.ZodEffects<z.ZodString, string, string>;
    add: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    emoji: string;
    add: boolean;
}, {
    emoji: string;
    add: boolean;
}>;
declare const editBody: z.ZodObject<{
    content: z.ZodString;
}, "strip", z.ZodTypeAny, {
    content: string;
}, {
    content: string;
}>;
declare const membersQ: z.ZodObject<{
    q: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    q: string;
}, {
    q?: string | undefined;
}>;
declare const reasonBody: z.ZodObject<{
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    reason?: string | undefined;
}, {
    reason?: string | undefined;
}>;
declare const banBody: z.ZodObject<{
    reason: z.ZodOptional<z.ZodString>;
    deleteHours: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    deleteHours: number;
    reason?: string | undefined;
}, {
    reason?: string | undefined;
    deleteHours?: number | undefined;
}>;
declare const timeoutBody: z.ZodObject<{
    minutes: z.ZodNumber;
    reason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    minutes: number;
    reason?: string | undefined;
}, {
    minutes: number;
    reason?: string | undefined;
}>;
declare const dmBody: z.ZodObject<{
    content: z.ZodString;
}, "strip", z.ZodTypeAny, {
    content: string;
}, {
    content: string;
}>;
declare const leaveBody: z.ZodObject<{
    confirmName: z.ZodString;
}, "strip", z.ZodTypeAny, {
    confirmName: string;
}, {
    confirmName: string;
}>;
declare const createChannelBody: z.ZodObject<{
    name: z.ZodString;
    kind: z.ZodEnum<["text", "voice", "category", "announcement", "stage", "forum"]>;
    parentId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    slowmode: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name: string;
    kind: "announcement" | "category" | "text" | "voice" | "stage" | "forum";
    parentId?: string | null | undefined;
    topic?: string | null | undefined;
    slowmode?: number | undefined;
}, {
    name: string;
    kind: "announcement" | "category" | "text" | "voice" | "stage" | "forum";
    parentId?: string | null | undefined;
    topic?: string | null | undefined;
    slowmode?: number | undefined;
}>;
declare const updateChannelBody: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    topic: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    slowmode: z.ZodOptional<z.ZodNumber>;
    parentId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    nsfw: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    parentId?: string | null | undefined;
    topic?: string | null | undefined;
    nsfw?: boolean | undefined;
    slowmode?: number | undefined;
}, {
    name?: string | undefined;
    parentId?: string | null | undefined;
    topic?: string | null | undefined;
    nsfw?: boolean | undefined;
    slowmode?: number | undefined;
}>;
declare const roleBody: z.ZodObject<{
    name: z.ZodString;
    color: z.ZodOptional<z.ZodNumber>;
    hoist: z.ZodOptional<z.ZodBoolean>;
    mentionable: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    color?: number | undefined;
    hoist?: boolean | undefined;
    mentionable?: boolean | undefined;
}, {
    name: string;
    color?: number | undefined;
    hoist?: boolean | undefined;
    mentionable?: boolean | undefined;
}>;
declare const updateRoleBody: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    hoist: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    mentionable: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    color?: number | undefined;
    name?: string | undefined;
    hoist?: boolean | undefined;
    mentionable?: boolean | undefined;
}, {
    color?: number | undefined;
    name?: string | undefined;
    hoist?: boolean | undefined;
    mentionable?: boolean | undefined;
}>;
declare const broadcastBody: z.ZodObject<{
    channelIds: z.ZodArray<z.ZodString, "many">;
    content: z.ZodOptional<z.ZodString>;
    embed: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        title: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        url: z.ZodOptional<z.ZodString>;
        color: z.ZodOptional<z.ZodNumber>;
        image: z.ZodOptional<z.ZodString>;
        thumbnail: z.ZodOptional<z.ZodString>;
        footer: z.ZodOptional<z.ZodString>;
        author: z.ZodOptional<z.ZodString>;
        timestamp: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        color?: number | undefined;
        title?: string | undefined;
        description?: string | undefined;
        footer?: string | undefined;
        author?: string | undefined;
        url?: string | undefined;
        image?: string | undefined;
        thumbnail?: string | undefined;
        timestamp?: boolean | undefined;
    }, {
        color?: number | undefined;
        title?: string | undefined;
        description?: string | undefined;
        footer?: string | undefined;
        author?: string | undefined;
        url?: string | undefined;
        image?: string | undefined;
        thumbnail?: string | undefined;
        timestamp?: boolean | undefined;
    }>>>;
    allowEveryone: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    channelIds: string[];
    content?: string | undefined;
    allowEveryone?: boolean | undefined;
    embed?: {
        color?: number | undefined;
        title?: string | undefined;
        description?: string | undefined;
        footer?: string | undefined;
        author?: string | undefined;
        url?: string | undefined;
        image?: string | undefined;
        thumbnail?: string | undefined;
        timestamp?: boolean | undefined;
    } | null | undefined;
}, {
    channelIds: string[];
    content?: string | undefined;
    allowEveryone?: boolean | undefined;
    embed?: {
        color?: number | undefined;
        title?: string | undefined;
        description?: string | undefined;
        footer?: string | undefined;
        author?: string | undefined;
        url?: string | undefined;
        image?: string | undefined;
        thumbnail?: string | undefined;
        timestamp?: boolean | undefined;
    } | null | undefined;
}>;
declare const searchQ: z.ZodObject<{
    text: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodString>;
    depth: z.ZodDefault<z.ZodNumber>;
    hasAttachment: z.ZodOptional<z.ZodEnum<["0", "1"]>>;
}, "strip", z.ZodTypeAny, {
    depth: number;
    text?: string | undefined;
    author?: string | undefined;
    hasAttachment?: "1" | "0" | undefined;
}, {
    text?: string | undefined;
    author?: string | undefined;
    depth?: number | undefined;
    hasAttachment?: "1" | "0" | undefined;
}>;
declare const purgeBody: z.ZodObject<{
    ids: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    ids: string[];
}, {
    ids: string[];
}>;
declare const alertsBody: z.ZodObject<{
    keywords: z.ZodArray<z.ZodString, "many">;
    mentions: z.ZodBoolean;
    dm: z.ZodBoolean;
    ignoreBots: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    dm: boolean;
    keywords: string[];
    mentions: boolean;
    ignoreBots: boolean;
}, {
    dm: boolean;
    keywords: string[];
    mentions: boolean;
    ignoreBots: boolean;
}>;
declare const alertsQ: z.ZodObject<{
    after: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    after?: number | undefined;
}, {
    after?: number | undefined;
}>;
declare const statsQ: z.ZodObject<{
    guildId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    guildId?: string | undefined;
}, {
    guildId?: string | undefined;
}>;
declare const premiumBulkBody: z.ZodEffects<z.ZodObject<{
    guildIds: z.ZodArray<z.ZodString, "many">;
    action: z.ZodEnum<["grant", "extend", "revoke"]>;
    tier: z.ZodOptional<z.ZodEnum<["premium", "premium_plus"]>>;
    days: z.ZodNullable<z.ZodNumber>;
    note: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    guildIds: string[];
    action: "grant" | "revoke" | "extend";
    days: number | null;
    note?: string | null | undefined;
    tier?: "premium" | "premium_plus" | undefined;
}, {
    guildIds: string[];
    action: "grant" | "revoke" | "extend";
    days: number | null;
    note?: string | null | undefined;
    tier?: "premium" | "premium_plus" | undefined;
}>, {
    guildIds: string[];
    action: "grant" | "revoke" | "extend";
    days: number | null;
    note?: string | null | undefined;
    tier?: "premium" | "premium_plus" | undefined;
}, {
    guildIds: string[];
    action: "grant" | "revoke" | "extend";
    days: number | null;
    note?: string | null | undefined;
    tier?: "premium" | "premium_plus" | undefined;
}>;
declare const premiumModulesBody: z.ZodObject<{
    locked: z.ZodRecord<z.ZodString, z.ZodEnum<["premium", "premium_plus"]>>;
}, "strip", z.ZodTypeAny, {
    locked: Record<string, "premium" | "premium_plus">;
}, {
    locked: Record<string, "premium" | "premium_plus">;
}>;
declare const premiumCodesBody: z.ZodObject<{
    tier: z.ZodEnum<["premium", "premium_plus"]>;
    days: z.ZodNullable<z.ZodNumber>;
    count: z.ZodDefault<z.ZodNumber>;
    note: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    count: number;
    tier: "premium" | "premium_plus";
    days: number | null;
    note?: string | null | undefined;
}, {
    tier: "premium" | "premium_plus";
    days: number | null;
    count?: number | undefined;
    note?: string | null | undefined;
}>;
declare const bannerBody: z.ZodObject<{
    text: z.ZodString;
    level: z.ZodEnum<["info", "warning", "danger"]>;
    until: z.ZodNullable<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    text: string;
    level: "info" | "danger" | "warning";
    until: string | null;
}, {
    text: string;
    level: "info" | "danger" | "warning";
    until: string | null;
}>;
declare const premiumSettingsBody: z.ZodObject<{
    trial: z.ZodObject<{
        days: z.ZodNumber;
        tier: z.ZodEnum<["premium", "premium_plus"]>;
    }, "strip", z.ZodTypeAny, {
        tier: "premium" | "premium_plus";
        days: number;
    }, {
        tier: "premium" | "premium_plus";
        days: number;
    }>;
    remind: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    remind: boolean;
    trial: {
        tier: "premium" | "premium_plus";
        days: number;
    };
}, {
    remind: boolean;
    trial: {
        tier: "premium" | "premium_plus";
        days: number;
    };
}>;
declare const maintenanceBody: z.ZodObject<{
    on: z.ZodBoolean;
    message: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    message: string;
    on: boolean;
}, {
    on: boolean;
    message?: string | undefined;
}>;
declare const blockBody: z.ZodObject<{
    kind: z.ZodEnum<["guild", "user"]>;
    id: z.ZodString;
    reason: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    name: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    kind: "user" | "guild";
    reason?: string | null | undefined;
    name?: string | null | undefined;
}, {
    id: string;
    kind: "user" | "guild";
    reason?: string | null | undefined;
    name?: string | null | undefined;
}>;
declare const redeemBody: z.ZodObject<{
    code: z.ZodString;
}, "strip", z.ZodTypeAny, {
    code: string;
}, {
    code: string;
}>;
declare const logsQ: z.ZodObject<{
    after: z.ZodOptional<z.ZodNumber>;
    source: z.ZodOptional<z.ZodEnum<["api", "bot"]>>;
    level: z.ZodOptional<z.ZodEnum<["error", "warn"]>>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    source?: "bot" | "api" | undefined;
    after?: number | undefined;
    level?: "warn" | "error" | undefined;
}, {
    source?: "bot" | "api" | undefined;
    after?: number | undefined;
    limit?: number | undefined;
    level?: "warn" | "error" | undefined;
}>;
/** Owner-Bereich: alle Kanäle, Live-Feed, Server, Bot. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Bot-Owner ist. */
export declare class OwnerMonitorController {
    private readonly s;
    private readonly live;
    private readonly prisma;
    private readonly mod;
    private readonly tools;
    private readonly alerts;
    private readonly premium;
    private readonly control;
    constructor(s: OwnerMonitorService, live: OwnerLiveService, prisma: PrismaService, mod: OwnerModerationService, tools: OwnerToolsService, alerts: OwnerAlertsService, premium: OwnerPremiumService, control: OwnerControlService);
    private owner;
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
        botId: string | null;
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
    deleteMessage(a: Actor, id: string, mid: string): Promise<void>;
    pin(a: Actor, id: string, mid: string, b: z.infer<typeof pinBody>): Promise<void>;
    react(a: Actor, id: string, mid: string, b: z.infer<typeof reactBody>): Promise<void>;
    edit(a: Actor, id: string, mid: string, b: z.infer<typeof editBody>): Promise<void>;
    members(a: Actor, gid: string, q: z.infer<typeof membersQ>): Promise<{
        members: import("./owner-moderation.service").OwnerMember[];
        roles: {
            id: string;
            name: string;
            color: number;
        }[];
    }>;
    member(a: Actor, gid: string, uid: string): Promise<{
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
        member: import("./owner-moderation.service").OwnerMember;
        banned: null;
    }>;
    kick(a: Actor, gid: string, uid: string, b: z.infer<typeof reasonBody>): Promise<void>;
    ban(a: Actor, gid: string, uid: string, b: z.infer<typeof banBody>): Promise<void>;
    timeout(a: Actor, gid: string, uid: string, b: z.infer<typeof timeoutBody>): Promise<{
        until: string | null;
    }>;
    addRole(a: Actor, gid: string, uid: string, rid: string): Promise<void>;
    removeRole(a: Actor, gid: string, uid: string, rid: string): Promise<void>;
    bans(a: Actor, gid: string): Promise<{
        id: string;
        name: string;
        username: string;
        avatar: string | null;
        reason: string | null;
    }[]>;
    unban(a: Actor, gid: string, uid: string): Promise<void>;
    dm(a: Actor, uid: string, b: z.infer<typeof dmBody>): Promise<void>;
    /** Bot verlässt den Server – nur mit exakt eingetipptem Servernamen. */
    leave(a: Actor, gid: string, b: z.infer<typeof leaveBody>): Promise<void>;
    structure(a: Actor, gid: string): Promise<{
        channels: {
            id: string;
            name: string;
            kind: string;
            parentId: string | null;
            position: number;
            topic: string | null;
            slowmode: number;
            nsfw: boolean;
        }[];
        roles: {
            id: string;
            name: string;
            color: number;
            position: number;
            hoist: boolean;
            mentionable: boolean;
            managed: boolean;
        }[];
    }>;
    createChannel(a: Actor, gid: string, b: z.infer<typeof createChannelBody>): Promise<{
        id: string;
        name: string;
    }>;
    updateChannel(a: Actor, gid: string, cid: string, b: z.infer<typeof updateChannelBody>): Promise<void>;
    deleteChannel(a: Actor, gid: string, cid: string): Promise<void>;
    createRole(a: Actor, gid: string, b: z.infer<typeof roleBody>): Promise<{
        id: string;
        name: string;
    }>;
    updateRole(a: Actor, gid: string, rid: string, b: z.infer<typeof updateRoleBody>): Promise<void>;
    deleteRole(a: Actor, gid: string, rid: string): Promise<void>;
    broadcast(a: Actor, b: z.infer<typeof broadcastBody>): Promise<{
        sent: number;
        failed: number;
        results: {
            channelId: string;
            name: string;
            ok: boolean;
            error?: string;
            messageId?: string;
        }[];
    }>;
    search(a: Actor, id: string, q: z.infer<typeof searchQ>): Promise<{
        scanned: number;
        oldest: string | null;
        matches: import("./owner-monitor.service").OwnerMessage[];
    }>;
    purge(a: Actor, id: string, b: z.infer<typeof purgeBody>): Promise<{
        deleted: number;
        skipped: number;
        errors: string[];
    }>;
    alertList(a: Actor, q: z.infer<typeof alertsQ>): Promise<{
        alerts: import("./owner-alerts.service").Alert[];
        lastSeq: number;
    }>;
    alertClear(a: Actor): Promise<void>;
    alertSettings(a: Actor): Promise<import("./owner-alerts.service").AlertSettings>;
    alertSave(a: Actor, b: z.infer<typeof alertsBody>): Promise<{
        keywords: string[];
        mentions: boolean;
        dm: boolean;
        ignoreBots: boolean;
    }>;
    stats(a: Actor, q: z.infer<typeof statsQ>): Promise<{
        since: string;
        total: number;
        hours: {
            hour: string;
            count: number;
        }[];
        topChannels: {
            id: string;
            name: string;
            guildId: string;
            guildName: string;
            count: number;
        }[];
        topUsers: {
            id: string;
            name: string;
            avatar: string | null;
            bot: boolean;
            count: number;
        }[];
    }>;
    logs(a: Actor, q: z.infer<typeof logsQ>): Promise<{
        lines: import("./log-capture").LogLine[];
        lastSeq: number;
    }>;
    premiumOverview(a: Actor): Promise<{
        servers: ({
            grant: import("@enrp/shared").PremiumGrant | null;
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
            grant: import("@enrp/shared").PremiumGrant | null;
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
            tier: import("@enrp/shared").PremiumTier;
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
            tier: import("@enrp/shared").PremiumTier;
            days: number | null;
            note: string | null;
            createdAt: string;
            usedAt: string | null;
            usedBy: string | null;
            usedByName: string | null;
        }[];
        history: import("./premium-store").PremiumHistory[];
        summary: {
            active: number;
            soon: number;
            expired: number;
            openCodes: number;
        };
    }>;
    /** Premium vergeben / verlängern / entziehen – für einen oder viele Server auf einmal. */
    premiumBulk(a: Actor, b: z.infer<typeof premiumBulkBody>): Promise<{
        results: {
            guildId: string;
            ok: boolean;
            message?: string;
        }[];
    }>;
    /** Module, die nur mit Premium laufen. */
    premiumModules(a: Actor, b: z.infer<typeof premiumModulesBody>): Promise<{
        locked: Record<string, "premium" | "premium_plus">;
    }>;
    premiumCodes(a: Actor, b: z.infer<typeof premiumCodesBody>): Promise<{
        codes: string[];
    }>;
    premiumDeleteCode(a: Actor, id: string): Promise<void>;
    /** Testphase und Ablauf-Erinnerungen. */
    premiumSettings(a: Actor, b: z.infer<typeof premiumSettingsBody>): Promise<{
        trial: {
            days: number;
            tier: import("@enrp/shared").PremiumTier;
        };
        remind: boolean;
    }>;
    /** Erinnerungen jetzt prüfen und senden (sonst stündlich). */
    premiumRemind(a: Actor): Promise<{
        sent: string[];
    }>;
    controlState(a: Actor): Promise<{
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
    maintenance(a: Actor, b: z.infer<typeof maintenanceBody>): Promise<{
        on: boolean;
        message: string;
        since: string | null;
    }>;
    block(a: Actor, b: z.infer<typeof blockBody>): Promise<{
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
    unblock(a: Actor, kind: 'guild' | 'user', id: string): Promise<{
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
    /** Mitteilung oben in allen Dashboards (z. B. Wartung). */
    setBanner(a: Actor, b: z.infer<typeof bannerBody>): Promise<{
        banner: {
            updatedAt: string;
            text: string;
            level: "info" | "warning" | "danger";
            until: string | null;
        } | null;
    }>;
    clearBanner(a: Actor): Promise<{
        banner: {
            updatedAt: string;
            text: string;
            level: "info" | "warning" | "danger";
            until: string | null;
        } | null;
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
declare const botLogsBody: z.ZodObject<{
    lines: z.ZodArray<z.ZodObject<{
        at: z.ZodString;
        level: z.ZodEnum<["error", "warn", "info"]>;
        text: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        at: string;
        text: string;
        level: "info" | "warn" | "error";
    }, {
        at: string;
        text: string;
        level: "info" | "warn" | "error";
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    lines: {
        at: string;
        text: string;
        level: "info" | "warn" | "error";
    }[];
}, {
    lines: {
        at: string;
        text: string;
        level: "info" | "warn" | "error";
    }[];
}>;
/** Dienst-Endpunkte des Bots für den Owner-Bereich (Header `Authorization: Bot <BOT_API_TOKEN>`). */
export declare class OwnerBotController {
    private readonly live;
    private readonly alerts;
    private readonly control;
    constructor(live: OwnerLiveService, alerts: OwnerAlertsService, control: OwnerControlService);
    /** Sperren & Wartung (fragt der Bot alle 30 s ab). */
    state(): Promise<import("@enrp/shared").OwnerControlState>;
    feed(b: z.infer<typeof feedBody>): Promise<void>;
    status(b: z.infer<typeof statusBody>): void;
    /** Log-Zeilen des Bots für die Owner-Konsole (werden hier noch einmal geschwärzt). */
    logs(b: z.infer<typeof botLogsBody>): void;
}
/** Premium-Stand des gewählten Servers (Dashboard + `/premium`), Code einlösen, Mitteilung des Owners. */
export declare class PremiumController {
    private readonly premium;
    constructor(premium: OwnerPremiumService);
    status(): Promise<{
        guildId: null;
        trial: null;
        state: import("@enrp/shared").PremiumState;
        tierLabel: null;
        locked: never[];
        lockedAll: {};
        banner: import("./owner-premium.service").Banner | null;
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
        banner: import("./owner-premium.service").Banner | null;
    }>;
    trial(a: Actor): Promise<{
        state: import("@enrp/shared").PremiumState;
        tierLabel: string;
    }>;
    banner(): Promise<{
        banner: import("./owner-premium.service").Banner | null;
    }>;
    redeem(a: Actor, b: z.infer<typeof redeemBody>): Promise<{
        state: import("@enrp/shared").PremiumState;
        tierLabel: string;
    }>;
}
export {};
