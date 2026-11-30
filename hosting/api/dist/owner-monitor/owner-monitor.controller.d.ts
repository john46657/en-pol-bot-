import { z } from 'zod';
import type { Actor } from '../audit/audit.service';
import { AuditService } from '../audit/audit.service';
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
/** Owner-Seite: alle Kanäle + was geschrieben wird. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Owner ist. */
export declare class OwnerMonitorController {
    private readonly s;
    private readonly audit;
    constructor(s: OwnerMonitorService, audit: AuditService);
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
}
export {};
