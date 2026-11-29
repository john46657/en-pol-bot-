import { z } from 'zod';
import type { Actor } from '../audit/audit.service';
import type { AppRequest } from '../common/request-context';
import { PermissionService } from '../authz/permission.service';
import { CadService, type CadActor } from './cad.service';
import { CadTabletService } from './cad-tablet.service';
import { CadHandoverService } from './cad-handover.service';
import { CadStatsService } from './cad-stats.service';
import { CadAiService } from './cad-ai.service';
import { CadConfigService } from './cad-config.service';
import { ErlcService, erlcServerInput } from './erlc.service';
import { ErlcSyncService } from './erlc-sync.service';
import { ErlcWantedService } from './erlc-wanted.service';
declare const incidentBody: z.ZodObject<{
    title: z.ZodString;
    type: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    keyword: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    priority: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodString>;
    location: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    involved: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    requiredUnits: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    internalNotes: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    mapX: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    mapZ: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    dispatcherId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    restrictRoleIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    title: string;
    status?: string | undefined;
    type?: any;
    description?: any;
    internalNotes?: any;
    priority?: string | undefined;
    location?: any;
    dispatcherId?: any;
    keyword?: any;
    mapX?: any;
    mapZ?: any;
    involved?: any;
    requiredUnits?: any;
    restrictRoleIds?: string[] | undefined;
}, {
    title: string;
    status?: string | undefined;
    type?: any;
    description?: any;
    internalNotes?: any;
    priority?: string | undefined;
    location?: any;
    dispatcherId?: any;
    keyword?: any;
    mapX?: any;
    mapZ?: any;
    involved?: any;
    requiredUnits?: any;
    restrictRoleIds?: string[] | undefined;
}>;
declare const unitBody: z.ZodObject<{
    callsign: z.ZodString;
    name: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    type: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    icon: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    status: z.ZodOptional<z.ZodString>;
    discordRoleId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    guildId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    erlcTeam: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    operational: z.ZodOptional<z.ZodBoolean>;
    vehicle: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    mapX: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    mapZ: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    statusRoleIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    callsign: string;
    vehicle?: any;
    guildId?: any;
    status?: string | undefined;
    notes?: any;
    color?: any;
    type?: any;
    mapX?: any;
    mapZ?: any;
    name?: any;
    icon?: any;
    discordRoleId?: any;
    erlcTeam?: any;
    operational?: boolean | undefined;
    statusRoleIds?: string[] | undefined;
}, {
    callsign: string;
    vehicle?: any;
    guildId?: any;
    status?: string | undefined;
    notes?: any;
    color?: any;
    type?: any;
    mapX?: any;
    mapZ?: any;
    name?: any;
    icon?: any;
    discordRoleId?: any;
    erlcTeam?: any;
    operational?: boolean | undefined;
    statusRoleIds?: string[] | undefined;
}>;
declare const memberBody: z.ZodObject<{
    userId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    discordId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    discordName: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    robloxName: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    robloxId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    erlcName: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    team: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    unitId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    zelloName: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    callsign: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    department: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    rank: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    extra: z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodNumber]>>>>;
}, "strip", z.ZodTypeAny, {
    userId?: any;
    unitId?: any;
    callsign?: any;
    discordId?: any;
    discordName?: any;
    robloxName?: any;
    robloxId?: any;
    erlcName?: any;
    team?: any;
    zelloName?: any;
    department?: any;
    rank?: any;
    extra?: Record<string, string | number> | null | undefined;
}, {
    userId?: any;
    unitId?: any;
    callsign?: any;
    discordId?: any;
    discordName?: any;
    robloxName?: any;
    robloxId?: any;
    erlcName?: any;
    team?: any;
    zelloName?: any;
    department?: any;
    rank?: any;
    extra?: Record<string, string | number> | null | undefined;
}>;
declare const mapObjectBody: z.ZodObject<{
    kind: z.ZodEnum<["POI", "ZONE"]>;
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    category: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    layer: z.ZodString;
    icon: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    x: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    z: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    points: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>, "many">>>;
    roleIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    incidentType: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    autoAction: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    kind: "POI" | "ZONE";
    layer: string;
    color?: any;
    category?: any;
    description?: any;
    icon?: any;
    x?: any;
    z?: any;
    points?: [number, number][] | null | undefined;
    roleIds?: string[] | undefined;
    incidentType?: any;
    autoAction?: any;
}, {
    name: string;
    kind: "POI" | "ZONE";
    layer: string;
    color?: any;
    category?: any;
    description?: any;
    icon?: any;
    x?: any;
    z?: any;
    points?: [number, number][] | null | undefined;
    roleIds?: string[] | undefined;
    incidentType?: any;
    autoAction?: any;
}>;
declare const linkBody: z.ZodObject<{
    name: z.ZodString;
    sourceGuildId: z.ZodString;
    targetGuildId: z.ZodString;
    active: z.ZodOptional<z.ZodBoolean>;
    sendTypes: z.ZodOptional<z.ZodArray<z.ZodEnum<["incidents", "incident_status", "unit_requests", "calls", "announcements", "radio"]>, "many">>;
    allowActions: z.ZodOptional<z.ZodArray<z.ZodEnum<["status_report", "radio", "view_incidents", "dispatch"]>, "many">>;
    roleIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    channels: z.ZodOptional<z.ZodRecord<z.ZodEnum<["incidents", "incident_status", "unit_requests", "calls", "announcements", "radio"]>, z.ZodArray<z.ZodString, "many">>>;
    notify: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    sourceGuildId: string;
    targetGuildId: string;
    active?: boolean | undefined;
    roleIds?: string[] | undefined;
    notify?: boolean | undefined;
    sendTypes?: ("incidents" | "calls" | "announcements" | "radio" | "incident_status" | "unit_requests")[] | undefined;
    allowActions?: ("dispatch" | "radio" | "status_report" | "view_incidents")[] | undefined;
    channels?: Partial<Record<"incidents" | "calls" | "announcements" | "radio" | "incident_status" | "unit_requests", string[]>> | undefined;
}, {
    name: string;
    sourceGuildId: string;
    targetGuildId: string;
    active?: boolean | undefined;
    roleIds?: string[] | undefined;
    notify?: boolean | undefined;
    sendTypes?: ("incidents" | "calls" | "announcements" | "radio" | "incident_status" | "unit_requests")[] | undefined;
    allowActions?: ("dispatch" | "radio" | "status_report" | "view_incidents")[] | undefined;
    channels?: Partial<Record<"incidents" | "calls" | "announcements" | "radio" | "incident_status" | "unit_requests", string[]>> | undefined;
}>;
declare const listQ: z.ZodObject<{
    active: z.ZodOptional<z.ZodEnum<["true", "false"]>>;
    q: z.ZodOptional<z.ZodString>;
    take: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    take?: number | undefined;
    active?: "true" | "false" | undefined;
    q?: string | undefined;
}, {
    take?: number | undefined;
    active?: "true" | "false" | undefined;
    q?: string | undefined;
}>;
declare const statusBody: z.ZodObject<{
    status: z.ZodString;
    note: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: string;
    note?: string | undefined;
}, {
    status: string;
    note?: string | undefined;
}>;
declare const feedbackBody: z.ZodObject<{
    kind: z.ZodEnum<["accepted" | "en_route" | "on_scene" | "support" | "under_control" | "completed", ...("accepted" | "en_route" | "on_scene" | "support" | "under_control" | "completed")[]]>;
    incidentId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    note: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
}, "strip", z.ZodTypeAny, {
    kind: "accepted" | "en_route" | "on_scene" | "support" | "under_control" | "completed";
    incidentId?: any;
    note?: any;
}, {
    kind: "accepted" | "en_route" | "on_scene" | "support" | "under_control" | "completed";
    incidentId?: any;
    note?: any;
}>;
declare const radioBody: z.ZodObject<{
    text: z.ZodString;
    unitId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    incidentId: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    incidentNumber: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
    callsign: z.ZodOptional<z.ZodNullable<z.ZodTypeAny>>;
}, "strip", z.ZodTypeAny, {
    text: string;
    incidentId?: any;
    unitId?: any;
    callsign?: any;
    incidentNumber?: any;
}, {
    text: string;
    incidentId?: any;
    unitId?: any;
    callsign?: any;
    incidentNumber?: any;
}>;
export declare class CadController {
    private readonly s;
    private readonly tablet;
    private readonly cfg;
    private readonly perms;
    private readonly handover;
    private readonly statsSvc;
    private readonly erlc;
    private readonly ai;
    constructor(s: CadService, tablet: CadTabletService, cfg: CadConfigService, perms: PermissionService, handover: CadHandoverService, statsSvc: CadStatsService, erlc: ErlcService, ai: CadAiService);
    config(): Promise<import("@enrp/shared").CadConfig>;
    saveConfig(a: Actor, b: Record<string, unknown>): Promise<import("@enrp/shared").CadConfig>;
    /** Spieler-Positionen mit gemeldeter PLZ – zum Prüfen, ob die Positionen genau zur Karte passen. */
    mapCalibration(): Promise<{
        samples: import("@enrp/shared").PostalSample[];
    }>;
    overview(a: CadActor): Promise<{
        config: import("@enrp/shared").CadConfig;
        incidents: {
            calls: {
                id: string;
                incidentId: string | null;
                callNumber: number;
            }[];
            units: ({
                unit: {
                    id: string;
                    status: string;
                    type: string | null;
                    callsign: string;
                    name: string | null;
                };
            } & {
                incidentId: string;
                unitId: string;
                assignedAt: Date;
                clearedAt: Date | null;
            })[];
            number: string;
            serverId: string | null;
            guildId: string | null;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            version: number;
            type: string | null;
            title: string;
            description: string | null;
            internalNotes: string | null;
            priority: string;
            source: string;
            location: string | null;
            dispatcherId: string | null;
            supervisorId: string | null;
            closedAt: Date | null;
            keyword: string | null;
            mapX: number | null;
            mapZ: number | null;
            involved: string | null;
            requiredUnits: string | null;
            restrictRoleIds: string[];
        }[];
        units: {
            crew: {
                id: string;
                discordName: string | null;
                discordId: string | null;
                robloxName: string | null;
                erlcName: string | null;
                callsign: string | null;
                team: string | null;
                inGame: boolean;
            }[];
            memberNames: string[];
            current: {
                number: string;
                id: string;
                status: string;
                title: string;
            } | null;
            position: {
                x: number;
                z: number;
                source: "erlc";
                street: string | null;
                postal: string | null;
            } | {
                x: number;
                z: number;
                source: "manual";
                street: null;
                postal: null;
            } | null;
            members: {
                userId: string;
                unitId: string;
            }[];
            incidents: ({
                incident: {
                    number: string;
                    id: string;
                    status: string;
                    title: string;
                };
            } & {
                incidentId: string;
                unitId: string;
                assignedAt: Date;
                clearedAt: Date | null;
            })[];
            serverId: string | null;
            vehicle: string | null;
            guildId: string | null;
            id: string;
            status: string;
            notes: string | null;
            updatedAt: Date;
            color: string | null;
            type: string | null;
            callsign: string;
            mapX: number | null;
            mapZ: number | null;
            name: string | null;
            icon: string | null;
            discordRoleId: string | null;
            erlcTeam: string | null;
            operational: boolean;
            statusRoleIds: string[];
        }[];
        calls: {
            incident: {
                number: string;
                id: string;
                status: string;
            } | null;
            server: {
                id: string;
                name: string;
            };
            serverId: string;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            incidentId: string | null;
            description: string | null;
            source: string;
            startedAt: Date;
            mapX: number | null;
            mapZ: number | null;
            team: string | null;
            callNumber: number;
            callerRobloxId: string | null;
            callerName: string | null;
            positionDescriptor: string | null;
            claimedById: string | null;
            positionSource: string | null;
            lastSeenAt: Date | null;
        }[];
        radio: {
            authorName: string | null;
            incidentNumber: string | null;
            guildId: string | null;
            id: string;
            createdAt: Date;
            authorId: string | null;
            incidentId: string | null;
            unitId: string | null;
            callsign: string | null;
            discordId: string | null;
            text: string;
        }[];
        erlc: {
            id: string;
            name: string;
            logoUrl: string | null;
            status: string;
            lastSyncAt: Date | null;
            lastError: string | null;
            latencyMs: number | null;
            players: number | null;
            maxPlayers: number | null;
            queue: number | null;
            staffOnline: number | null;
        }[];
        counts: {
            persons: number | null;
            vehicles: number | null;
        };
    }>;
    map(a: CadActor): Promise<{
        incidents: {
            stale: boolean;
            cases: {
                number: string;
                id: string;
                status: string;
                title: string;
            }[];
            calls: {
                id: string;
                incidentId: string | null;
                callNumber: number;
            }[];
            units: ({
                unit: {
                    id: string;
                    status: string;
                    type: string | null;
                    callsign: string;
                    name: string | null;
                };
            } & {
                incidentId: string;
                unitId: string;
                assignedAt: Date;
                clearedAt: Date | null;
            })[];
            number: string;
            serverId: string | null;
            guildId: string | null;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            version: number;
            type: string | null;
            title: string;
            description: string | null;
            internalNotes: string | null;
            priority: string;
            source: string;
            location: string | null;
            dispatcherId: string | null;
            supervisorId: string | null;
            closedAt: Date | null;
            keyword: string | null;
            mapX: number | null;
            mapZ: number | null;
            involved: string | null;
            requiredUnits: string | null;
            restrictRoleIds: string[];
        }[];
        calls: {
            positionSource: string | null;
            notReported: boolean;
            cases: {
                number: string;
                id: string;
                status: string;
                title: string;
            }[];
            incident: {
                number: string;
                id: string;
                status: string;
            } | null;
            server: {
                id: string;
                name: string;
            };
            serverId: string;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            incidentId: string | null;
            description: string | null;
            source: string;
            startedAt: Date;
            mapX: number | null;
            mapZ: number | null;
            team: string | null;
            callNumber: number;
            callerRobloxId: string | null;
            callerName: string | null;
            positionDescriptor: string | null;
            claimedById: string | null;
            lastSeenAt: Date | null;
        }[];
        units: {
            crew: {
                id: string;
                discordName: string | null;
                discordId: string | null;
                robloxName: string | null;
                erlcName: string | null;
                callsign: string | null;
                team: string | null;
                inGame: boolean;
            }[];
            memberNames: string[];
            current: {
                number: string;
                id: string;
                status: string;
                title: string;
            } | null;
            position: {
                x: number;
                z: number;
                source: "erlc";
                street: string | null;
                postal: string | null;
            } | {
                x: number;
                z: number;
                source: "manual";
                street: null;
                postal: null;
            } | null;
            members: {
                userId: string;
                unitId: string;
            }[];
            incidents: ({
                incident: {
                    number: string;
                    id: string;
                    status: string;
                    title: string;
                };
            } & {
                incidentId: string;
                unitId: string;
                assignedAt: Date;
                clearedAt: Date | null;
            })[];
            serverId: string | null;
            vehicle: string | null;
            guildId: string | null;
            id: string;
            status: string;
            notes: string | null;
            updatedAt: Date;
            color: string | null;
            type: string | null;
            callsign: string;
            mapX: number | null;
            mapZ: number | null;
            name: string | null;
            icon: string | null;
            discordRoleId: string | null;
            erlcTeam: string | null;
            operational: boolean;
            statusRoleIds: string[];
        }[];
        objects: {
            serverId: string | null;
            id: string;
            createdById: string | null;
            createdAt: Date;
            updatedAt: Date;
            color: string | null;
            category: string | null;
            description: string | null;
            name: string;
            icon: string | null;
            kind: string;
            layer: string;
            x: number | null;
            z: number | null;
            points: import("@prisma/client/runtime/library").JsonValue | null;
            roleIds: string[];
            incidentType: string | null;
            autoAction: string | null;
        }[];
        players: (import("./erlc.service").ErlcPlayer & {
            serverId: string;
            staff: boolean;
        })[];
        vehicles: {
            id: string;
            serverId: string;
            name: string;
            owner: string;
            plate: string | null;
            colorHex: string | null;
            colorName: string | null;
            x: number;
            z: number;
            positionHint: string;
            category: string | null;
            icon: string | null;
            unit: string | null;
            uncertain: boolean;
        }[];
        stale: boolean;
        erlc: {
            id: string;
            name: string;
            status: string;
            lastSyncAt: Date | null;
        }[];
        unplaced: {
            incidents: {
                id: string;
                number: string;
                title: string;
                priority: string;
                status: string;
                type: string | null;
                location: string | null;
                cases: {
                    number: string;
                    id: string;
                    status: string;
                    title: string;
                }[];
            }[];
            calls: {
                id: string;
                callNumber: number;
                description: string | null;
                positionDescriptor: string | null;
                status: string;
                startedAt: Date;
                notReported: boolean;
                cases: {
                    number: string;
                    id: string;
                    status: string;
                    title: string;
                }[];
            }[];
        };
    }>;
    incidents(a: CadActor & {
        roles: string[];
    }, q: z.infer<typeof listQ>): Promise<{
        calls: {
            id: string;
            incidentId: string | null;
            callNumber: number;
        }[];
        units: ({
            unit: {
                id: string;
                status: string;
                type: string | null;
                callsign: string;
                name: string | null;
            };
        } & {
            incidentId: string;
            unitId: string;
            assignedAt: Date;
            clearedAt: Date | null;
        })[];
        number: string;
        serverId: string | null;
        guildId: string | null;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        version: number;
        type: string | null;
        title: string;
        description: string | null;
        internalNotes: string | null;
        priority: string;
        source: string;
        location: string | null;
        dispatcherId: string | null;
        supervisorId: string | null;
        closedAt: Date | null;
        keyword: string | null;
        mapX: number | null;
        mapZ: number | null;
        involved: string | null;
        requiredUnits: string | null;
        restrictRoleIds: string[];
    }[]>;
    incident(a: CadActor & {
        roles: string[];
    }, id: string): Promise<{
        calls: {
            serverId: string;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            incidentId: string | null;
            description: string | null;
            source: string;
            startedAt: Date;
            mapX: number | null;
            mapZ: number | null;
            team: string | null;
            callNumber: number;
            callerRobloxId: string | null;
            callerName: string | null;
            positionDescriptor: string | null;
            claimedById: string | null;
            positionSource: string | null;
            lastSeenAt: Date | null;
        }[];
        names: {
            [k: string]: string;
        };
        log: {
            guildId: string | null;
            id: string;
            createdAt: Date;
            authorId: string | null;
            incidentId: string;
            unitId: string | null;
            kind: string;
            text: string;
        }[];
        units: ({
            unit: {
                id: string;
                status: string;
                type: string | null;
                callsign: string;
                name: string | null;
            };
        } & {
            incidentId: string;
            unitId: string;
            assignedAt: Date;
            clearedAt: Date | null;
        })[];
        number: string;
        serverId: string | null;
        guildId: string | null;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        version: number;
        type: string | null;
        title: string;
        description: string | null;
        internalNotes: string | null;
        priority: string;
        source: string;
        location: string | null;
        dispatcherId: string | null;
        supervisorId: string | null;
        closedAt: Date | null;
        keyword: string | null;
        mapX: number | null;
        mapZ: number | null;
        involved: string | null;
        requiredUnits: string | null;
        restrictRoleIds: string[];
    }>;
    /** KI-Einsatzassistent: Status (ohne KI-Aufruf) und Vorschlag für einen Einsatz – ändert selbst nichts. */
    aiState(): {
        available: boolean;
        reason: string | null;
        model: string;
        usedToday: number;
        dailyLimit: number;
    };
    aiSuggest(a: CadActor & {
        roles: string[];
    }, id: string, b: {
        force?: boolean;
    }): Promise<import("./cad-ai.service").CadAiSuggestion>;
    createIncident(a: CadActor, b: z.infer<typeof incidentBody>): Promise<{
        number: string;
        serverId: string | null;
        guildId: string | null;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        version: number;
        type: string | null;
        title: string;
        description: string | null;
        internalNotes: string | null;
        priority: string;
        source: string;
        location: string | null;
        dispatcherId: string | null;
        supervisorId: string | null;
        closedAt: Date | null;
        keyword: string | null;
        mapX: number | null;
        mapZ: number | null;
        involved: string | null;
        requiredUnits: string | null;
        restrictRoleIds: string[];
    }>;
    updateIncident(a: CadActor, id: string, b: Partial<z.infer<typeof incidentBody>>): Promise<{
        number: string;
        serverId: string | null;
        guildId: string | null;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        version: number;
        type: string | null;
        title: string;
        description: string | null;
        internalNotes: string | null;
        priority: string;
        source: string;
        location: string | null;
        dispatcherId: string | null;
        supervisorId: string | null;
        closedAt: Date | null;
        keyword: string | null;
        mapX: number | null;
        mapZ: number | null;
        involved: string | null;
        requiredUnits: string | null;
        restrictRoleIds: string[];
    }>;
    status(a: CadActor & {
        roles: string[];
    }, id: string, b: z.infer<typeof statusBody>): Promise<{
        number: string;
        serverId: string | null;
        guildId: string | null;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        version: number;
        type: string | null;
        title: string;
        description: string | null;
        internalNotes: string | null;
        priority: string;
        source: string;
        location: string | null;
        dispatcherId: string | null;
        supervisorId: string | null;
        closedAt: Date | null;
        keyword: string | null;
        mapX: number | null;
        mapZ: number | null;
        involved: string | null;
        requiredUnits: string | null;
        restrictRoleIds: string[];
    }>;
    note(a: CadActor, id: string, b: {
        text: string;
    }): Promise<void>;
    assign(a: CadActor & {
        roles: string[];
    }, id: string, b: {
        unitId: string;
    }): Promise<{
        ok: boolean;
    }>;
    clear(a: CadActor, id: string, unitId: string): Promise<void>;
    units(a: CadActor & {
        roles: string[];
    }): Promise<{
        crew: {
            id: string;
            discordName: string | null;
            discordId: string | null;
            robloxName: string | null;
            erlcName: string | null;
            callsign: string | null;
            team: string | null;
            inGame: boolean;
        }[];
        memberNames: string[];
        current: {
            number: string;
            id: string;
            status: string;
            title: string;
        } | null;
        position: {
            x: number;
            z: number;
            source: "erlc";
            street: string | null;
            postal: string | null;
        } | {
            x: number;
            z: number;
            source: "manual";
            street: null;
            postal: null;
        } | null;
        members: {
            userId: string;
            unitId: string;
        }[];
        incidents: ({
            incident: {
                number: string;
                id: string;
                status: string;
                title: string;
            };
        } & {
            incidentId: string;
            unitId: string;
            assignedAt: Date;
            clearedAt: Date | null;
        })[];
        serverId: string | null;
        vehicle: string | null;
        guildId: string | null;
        id: string;
        status: string;
        notes: string | null;
        updatedAt: Date;
        color: string | null;
        type: string | null;
        callsign: string;
        mapX: number | null;
        mapZ: number | null;
        name: string | null;
        icon: string | null;
        discordRoleId: string | null;
        erlcTeam: string | null;
        operational: boolean;
        statusRoleIds: string[];
    }[]>;
    createUnit(a: CadActor, b: z.infer<typeof unitBody>): Promise<{
        serverId: string | null;
        vehicle: string | null;
        guildId: string | null;
        id: string;
        status: string;
        notes: string | null;
        updatedAt: Date;
        color: string | null;
        type: string | null;
        callsign: string;
        mapX: number | null;
        mapZ: number | null;
        name: string | null;
        icon: string | null;
        discordRoleId: string | null;
        erlcTeam: string | null;
        operational: boolean;
        statusRoleIds: string[];
    }>;
    updateUnit(a: CadActor, id: string, b: Partial<z.infer<typeof unitBody>>): Promise<{
        serverId: string | null;
        vehicle: string | null;
        guildId: string | null;
        id: string;
        status: string;
        notes: string | null;
        updatedAt: Date;
        color: string | null;
        type: string | null;
        callsign: string;
        mapX: number | null;
        mapZ: number | null;
        name: string | null;
        icon: string | null;
        discordRoleId: string | null;
        erlcTeam: string | null;
        operational: boolean;
        statusRoleIds: string[];
    }>;
    deleteUnit(a: CadActor, id: string): Promise<void>;
    /** Leitstelle oder die Besatzung selbst (auch vom verbundenen SEK/K9-Server, falls freigegeben). */
    unitStatus(a: CadActor & {
        roles: string[];
    }, id: string, b: {
        status: string;
    }): Promise<{
        serverId: string | null;
        vehicle: string | null;
        guildId: string | null;
        id: string;
        status: string;
        notes: string | null;
        updatedAt: Date;
        color: string | null;
        type: string | null;
        callsign: string;
        mapX: number | null;
        mapZ: number | null;
        name: string | null;
        icon: string | null;
        discordRoleId: string | null;
        erlcTeam: string | null;
        operational: boolean;
        statusRoleIds: string[];
    }>;
    /** Rückmeldung zum Einsatz (MDT/Discord): gleiche Berechtigung wie der Einheitenstatus. */
    feedback(a: CadActor & {
        roles: string[];
    }, id: string, b: z.infer<typeof feedbackBody>): Promise<{
        ok: boolean;
        incidentId: string;
        number: string;
        callsign: string;
        unitStatus: "EN_ROUTE" | "ON_SCENE" | null;
    }>;
    mdt(a: CadActor): Promise<{
        units: {
            id: string;
            callsign: string;
            name: string | null;
            type: string | null;
            status: string;
            color: string | null;
            icon: string | null;
            vehicle: string | null;
            operational: boolean;
            incidents: {
                log: {
                    guildId: string | null;
                    id: string;
                    createdAt: Date;
                    authorId: string | null;
                    incidentId: string;
                    unitId: string | null;
                    kind: string;
                    text: string;
                }[];
                units: ({
                    unit: {
                        id: string;
                        status: string;
                        type: string | null;
                        callsign: string;
                        name: string | null;
                    };
                } & {
                    incidentId: string;
                    unitId: string;
                    assignedAt: Date;
                    clearedAt: Date | null;
                })[];
                number: string;
                serverId: string | null;
                guildId: string | null;
                id: string;
                status: string;
                createdAt: Date;
                updatedAt: Date;
                version: number;
                type: string | null;
                title: string;
                description: string | null;
                internalNotes: string | null;
                priority: string;
                source: string;
                location: string | null;
                dispatcherId: string | null;
                supervisorId: string | null;
                closedAt: Date | null;
                keyword: string | null;
                mapX: number | null;
                mapZ: number | null;
                involved: string | null;
                requiredUnits: string | null;
                restrictRoleIds: string[];
            }[];
        }[];
        radio: {
            guildId: string | null;
            id: string;
            createdAt: Date;
            authorId: string | null;
            incidentId: string | null;
            unitId: string | null;
            callsign: string | null;
            discordId: string | null;
            text: string;
        }[];
        notifications: {
            link: string | null;
            id: string;
            createdAt: Date;
            type: string;
            title: string;
            userId: string;
            entityId: string | null;
            archivedAt: Date | null;
            body: string | null;
            entityType: string | null;
            event: string | null;
            important: boolean;
            dedupeKey: string | null;
            readAt: Date | null;
        }[];
        history: never[] | {
            number: string;
            guildId: string | null;
            status: string;
            createdAt: Date;
            type: string | null;
            incidentId: string;
            priority: string;
            source: string;
            dispatcherId: string | null;
            closedAt: Date;
            units: string[];
            unitTypes: string[];
        }[];
        feedback: readonly [{
            readonly key: "accepted";
            readonly label: "Auftrag angenommen";
            readonly emoji: "\u2705";
            readonly unitStatus: "EN_ROUTE";
        }, {
            readonly key: "en_route";
            readonly label: "Ausger\u00FCckt";
            readonly emoji: "\uD83D\uDE93";
            readonly unitStatus: "EN_ROUTE";
        }, {
            readonly key: "on_scene";
            readonly label: "Am Einsatzort";
            readonly emoji: "\uD83D\uDCCD";
            readonly unitStatus: "ON_SCENE";
        }, {
            readonly key: "support";
            readonly label: "Unterst\u00FCtzung ben\u00F6tigt";
            readonly emoji: "\uD83C\uDD98";
        }, {
            readonly key: "under_control";
            readonly label: "Einsatz unter Kontrolle";
            readonly emoji: "\uD83D\uDEE1\uFE0F";
        }, {
            readonly key: "completed";
            readonly label: "Einsatz abgeschlossen (Meldung)";
            readonly emoji: "\uD83C\uDFC1";
        }];
        vehicles: {
            id: string;
            erlcServerId: string;
            serverName: string;
            key: string;
            active: boolean;
            uncertain: boolean;
            stale: boolean;
            api: {
                name: string;
                owner: string;
                ownerRobloxId: string | null;
                ownerTeam: string | null;
                plate: string | null;
                texture: string | null;
                colorHex: string | null;
                colorName: string | null;
                policeReason: string;
                firstSeenAt: Date;
                lastSeenAt: Date;
                apiChangedAt: Date;
            };
            driver: {
                state: "unavailable";
                label: "Fahrerdaten nicht verfügbar";
                hint: string;
            };
            ownerOnline: boolean;
            ownerPosition: {
                x: number;
                z: number;
                street: string | null;
                postal: string | null;
                hint: string;
            } | null;
            discord: {
                discordId: string | null;
                name: string | null;
            } | null;
            model: {
                id: string;
                name: string;
                category: string;
                imageUrl: string | null;
                internalCode: string | null;
                department: string | null;
            } | null;
            internal: {
                unitId: string | null;
                unit: {
                    id: string;
                    callsign: string;
                    name: string | null;
                } | null;
                status: string;
                internalCode: string | null;
                notes: string | null;
                tags: string[];
                version: number;
                updatedAt: Date;
            };
        }[];
    }>;
    handovers(): Promise<{
        snapshot: import("./cad-handover.service").HandoverSnapshot;
        createdByName: string | null;
        acknowledgedByName: string | null;
        guildId: string | null;
        id: string;
        notes: string;
        createdById: string | null;
        createdAt: Date;
        acknowledgedById: string | null;
        acknowledgedAt: Date | null;
        ackNote: string | null;
    }[]>;
    handoverDraft(): Promise<{
        snapshot: import("./cad-handover.service").HandoverSnapshot;
        previous: {
            snapshot: import("./cad-handover.service").HandoverSnapshot;
            createdByName: string | null;
            acknowledgedByName: string | null;
            guildId: string | null;
            id: string;
            notes: string;
            createdById: string | null;
            createdAt: Date;
            acknowledgedById: string | null;
            acknowledgedAt: Date | null;
            ackNote: string | null;
        } | null;
    }>;
    createHandover(a: CadActor, b: {
        notes: string;
    }): Promise<{
        guildId: string | null;
        id: string;
        notes: string;
        createdById: string | null;
        createdAt: Date;
        snapshot: import("@prisma/client/runtime/library").JsonValue;
        acknowledgedById: string | null;
        acknowledgedAt: Date | null;
        ackNote: string | null;
    }>;
    ackHandover(a: CadActor, id: string, b: {
        note?: string | null;
    }): Promise<{
        guildId: string | null;
        id: string;
        notes: string;
        createdById: string | null;
        createdAt: Date;
        snapshot: import("@prisma/client/runtime/library").JsonValue;
        acknowledgedById: string | null;
        acknowledgedAt: Date | null;
        ackNote: string | null;
    }>;
    stats(q: {
        days?: number;
    }): Promise<{
        days: number;
        since: string;
        generatedAt: string;
        totals: {
            created: number;
            closed: number;
            openNow: number;
            avgHandlingMin: number | null;
            medianHandlingMin: number | null;
        };
        byDay: {
            key: string;
            value: number;
        }[];
        byWeek: {
            key: string;
            value: number;
        }[];
        byMonth: {
            key: string;
            value: number;
        }[];
        byType: {
            key: string;
            label: string;
            value: number;
        }[];
        byPriority: {
            key: string;
            label: string;
            color: string | null;
            value: number;
        }[];
        byClosedStatus: {
            key: string;
            label: string;
            value: number;
        }[];
        bySource: {
            key: string;
            label: string;
            value: number;
        }[];
        units: {
            key: string;
            label: string;
            value: number;
        }[];
        unitTypes: {
            key: string;
            label: string;
            value: number;
        }[];
        duty: {
            totalHours: number;
            officers: number;
            sessions: number;
            top: {
                userId: string;
                name: string;
                hours: number;
            }[];
        };
    }>;
    calls(a: CadActor & {
        roles: string[];
    }, q: {
        status?: string;
    }): Promise<{
        incident: {
            number: string;
            id: string;
            status: string;
        } | null;
        server: {
            id: string;
            name: string;
        };
        serverId: string;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        incidentId: string | null;
        description: string | null;
        source: string;
        startedAt: Date;
        mapX: number | null;
        mapZ: number | null;
        team: string | null;
        callNumber: number;
        callerRobloxId: string | null;
        callerName: string | null;
        positionDescriptor: string | null;
        claimedById: string | null;
        positionSource: string | null;
        lastSeenAt: Date | null;
    }[]>;
    callAction(a: CadActor & {
        roles: string[];
    }, id: string, action: string, body: unknown): Promise<{
        serverId: string;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        incidentId: string | null;
        description: string | null;
        source: string;
        startedAt: Date;
        mapX: number | null;
        mapZ: number | null;
        team: string | null;
        callNumber: number;
        callerRobloxId: string | null;
        callerName: string | null;
        positionDescriptor: string | null;
        claimedById: string | null;
        positionSource: string | null;
        lastSeenAt: Date | null;
    } | {
        number: string;
        serverId: string | null;
        guildId: string | null;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        version: number;
        type: string | null;
        title: string;
        description: string | null;
        internalNotes: string | null;
        priority: string;
        source: string;
        location: string | null;
        dispatcherId: string | null;
        supervisorId: string | null;
        closedAt: Date | null;
        keyword: string | null;
        mapX: number | null;
        mapZ: number | null;
        involved: string | null;
        requiredUnits: string | null;
        restrictRoleIds: string[];
    } | {
        incidentId: string;
    }>;
    /** Tablet der Leitstelle: Meldungen, Aktivitätsbrett, Gesucht, Auto-BOLOs. */
    tabletView(a: CadActor): Promise<{
        calls: {
            id: string;
            callNumber: number;
            description: string | null;
            location: string | null;
            status: string;
            startedAt: string;
        }[];
        board: {
            key: string;
            name: string;
            callsign: string | null;
            rank: string | null;
            since: string | null;
            unitId: string | null;
            status: string | null;
            statusLabel: string | null;
            statusColor: string | null;
            availability: "unavailable" | "available" | "busy";
            inGame: boolean;
        }[];
        available: number;
        me: {
            unitId: string;
            callsign: string;
            status: string;
            availability: "unavailable" | "available" | "busy";
        } | null;
        statuses: {
            available: string | null;
            unavailable: string | null;
        };
        wanted: {
            id: string;
            name: string;
            reason: string;
            priority: string;
            since: string;
        }[];
        bolos: {
            id: string;
            plate: string;
            model: string | null;
            color: string | null;
            reason: string;
            priority: string;
            since: string;
        }[];
        inGameWanted: {
            name: string;
            stars: number;
            location: string | null;
        }[];
        wantedAllowed: boolean;
    }>;
    radio(q: {
        incidentId?: string;
        take?: number;
    }): Promise<{
        authorName: string | null;
        incidentNumber: string | null;
        guildId: string | null;
        id: string;
        createdAt: Date;
        authorId: string | null;
        incidentId: string | null;
        unitId: string | null;
        callsign: string | null;
        discordId: string | null;
        text: string;
    }[]>;
    /** Einheiten, als die man funken darf (Leitstelle: alle; sonst nur die eigene). */
    radioUnits(a: CadActor): Promise<{
        units: {
            id: string;
            callsign: string;
            name: string | null;
        }[];
        mine: string | null;
        dispatcher: boolean;
    }>;
    sendRadio(a: CadActor & {
        roles: string[];
    }, b: z.infer<typeof radioBody>): Promise<{
        incidentNumber: string | null;
        guildId: string | null;
        id: string;
        createdAt: Date;
        authorId: string | null;
        incidentId: string | null;
        unitId: string | null;
        callsign: string | null;
        discordId: string | null;
        text: string;
    }>;
    announce(a: CadActor, b: {
        text: string;
    }): Promise<{
        channels: number;
    }>;
    members(): Promise<{
        inGame: boolean;
        serverId: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        unitId: string | null;
        callsign: string | null;
        discordId: string | null;
        discordName: string | null;
        robloxName: string | null;
        robloxId: string | null;
        erlcName: string | null;
        team: string | null;
        zelloName: string | null;
        department: string | null;
        rank: string | null;
        extra: import("@prisma/client/runtime/library").JsonValue | null;
    }[]>;
    createMember(a: CadActor, b: z.infer<typeof memberBody>): Promise<{
        serverId: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        unitId: string | null;
        callsign: string | null;
        discordId: string | null;
        discordName: string | null;
        robloxName: string | null;
        robloxId: string | null;
        erlcName: string | null;
        team: string | null;
        zelloName: string | null;
        department: string | null;
        rank: string | null;
        extra: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    updateMember(a: CadActor, id: string, b: Partial<z.infer<typeof memberBody>>): Promise<{
        serverId: string | null;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string | null;
        unitId: string | null;
        callsign: string | null;
        discordId: string | null;
        discordName: string | null;
        robloxName: string | null;
        robloxId: string | null;
        erlcName: string | null;
        team: string | null;
        zelloName: string | null;
        department: string | null;
        rank: string | null;
        extra: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    deleteMember(a: CadActor, id: string): Promise<void>;
    objects(a: CadActor): Promise<{
        serverId: string | null;
        id: string;
        createdById: string | null;
        createdAt: Date;
        updatedAt: Date;
        color: string | null;
        category: string | null;
        description: string | null;
        name: string;
        icon: string | null;
        kind: string;
        layer: string;
        x: number | null;
        z: number | null;
        points: import("@prisma/client/runtime/library").JsonValue | null;
        roleIds: string[];
        incidentType: string | null;
        autoAction: string | null;
    }[]>;
    createObject(a: CadActor, b: z.infer<typeof mapObjectBody>): Promise<{
        serverId: string | null;
        id: string;
        createdById: string | null;
        createdAt: Date;
        updatedAt: Date;
        color: string | null;
        category: string | null;
        description: string | null;
        name: string;
        icon: string | null;
        kind: string;
        layer: string;
        x: number | null;
        z: number | null;
        points: import("@prisma/client/runtime/library").JsonValue | null;
        roleIds: string[];
        incidentType: string | null;
        autoAction: string | null;
    }>;
    updateObject(a: CadActor, id: string, b: Partial<z.infer<typeof mapObjectBody>>): Promise<{
        serverId: string | null;
        id: string;
        createdById: string | null;
        createdAt: Date;
        updatedAt: Date;
        color: string | null;
        category: string | null;
        description: string | null;
        name: string;
        icon: string | null;
        kind: string;
        layer: string;
        x: number | null;
        z: number | null;
        points: import("@prisma/client/runtime/library").JsonValue | null;
        roleIds: string[];
        incidentType: string | null;
        autoAction: string | null;
    }>;
    deleteObject(a: CadActor, id: string): Promise<void>;
    links(): import("@prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        active: boolean;
        name: string;
        roleIds: string[];
        notify: boolean;
        sourceGuildId: string;
        targetGuildId: string;
        sendTypes: string[];
        allowActions: string[];
        channels: import("@prisma/client/runtime/library").JsonValue | null;
    }[]>;
    createLink(a: CadActor, b: z.infer<typeof linkBody>): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        active: boolean;
        name: string;
        roleIds: string[];
        notify: boolean;
        sourceGuildId: string;
        targetGuildId: string;
        sendTypes: string[];
        allowActions: string[];
        channels: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    updateLink(a: CadActor, id: string, b: Partial<z.infer<typeof linkBody>>): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        active: boolean;
        name: string;
        roleIds: string[];
        notify: boolean;
        sourceGuildId: string;
        targetGuildId: string;
        sendTypes: string[];
        allowActions: string[];
        channels: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
    deleteLink(a: CadActor, id: string): Promise<void>;
    logs(): Promise<{
        id: string;
        action: string;
        module: string;
        entityType: string | null;
        entityId: string | null;
        after: import("@prisma/client/runtime/library").JsonValue;
        actor: string | null;
        createdAt: Date;
    }[]>;
}
declare const commandBody: z.ZodObject<{
    command: z.ZodString;
    confirm: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    command: string;
    confirm?: boolean | undefined;
}, {
    command: string;
    confirm?: boolean | undefined;
}>;
export declare class ErlcController {
    private readonly s;
    private readonly perms;
    private readonly records;
    constructor(s: ErlcService, perms: PermissionService, records: ErlcSyncService);
    /** Personen-/Fahrzeugseite: wer bzw. was gerade im Spiel ist (aus der ER:LC-API), mit Link zur Akte. */
    livePersons(): Promise<{
        servers: {
            id: string;
            name: string;
            status: string;
            lastSyncAt: Date | null;
        }[];
        items: {
            personId: string | null;
            serverName: string;
            name: string;
            robloxUserId: string | null;
            team: string | null;
            callsign: string | null;
            wantedStars: number;
        }[];
    } | {
        servers: {
            id: string;
            name: string;
            status: string;
            lastSyncAt: Date | null;
        }[];
        items: {
            vehicleId: string | null;
            ownerPersonId: string | null;
            serverName: string;
            name: string;
            owner: string;
            plate: string | null;
            colorName: string | null;
            colorHex: string | null;
        }[];
    }>;
    liveVehicles(): Promise<{
        servers: {
            id: string;
            name: string;
            status: string;
            lastSyncAt: Date | null;
        }[];
        items: {
            personId: string | null;
            serverName: string;
            name: string;
            robloxUserId: string | null;
            team: string | null;
            callsign: string | null;
            wantedStars: number;
        }[];
    } | {
        servers: {
            id: string;
            name: string;
            status: string;
            lastSyncAt: Date | null;
        }[];
        items: {
            vehicleId: string | null;
            ownerPersonId: string | null;
            serverName: string;
            name: string;
            owner: string;
            plate: string | null;
            colorName: string | null;
            colorHex: string | null;
        }[];
    }>;
    list(a: Actor): Promise<{
        id: string;
        name: string;
        serverRef: string | null;
        description: string | null;
        logoUrl: string | null;
        guildId: string | null;
        active: boolean;
        pollSeconds: number;
        features: string[];
        webhookEnabled: boolean;
        settings: {
            criticalCommands: string[];
            blockedCommands: string[];
        };
        status: string;
        statusLabel: string;
        lastSyncAt: Date | null;
        lastError: string | null;
        lastErrorAt: Date | null;
        latencyMs: number | null;
        rateLimit: {
            blockedUntil: number | null;
            buckets: import("./erlc-client").RateState[];
        };
        hasKey: boolean;
        keyMasked: string;
        webhookPath: string | null;
        paused: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    create(a: Actor, b: z.infer<typeof erlcServerInput>): Promise<{
        id: string;
        name: string;
        serverRef: string | null;
        description: string | null;
        logoUrl: string | null;
        guildId: string | null;
        active: boolean;
        pollSeconds: number;
        features: string[];
        webhookEnabled: boolean;
        settings: {
            criticalCommands: string[];
            blockedCommands: string[];
        };
        status: string;
        statusLabel: string;
        lastSyncAt: Date | null;
        lastError: string | null;
        lastErrorAt: Date | null;
        latencyMs: number | null;
        rateLimit: {
            blockedUntil: number | null;
            buckets: import("./erlc-client").RateState[];
        };
        hasKey: boolean;
        keyMasked: string;
        webhookPath: string | null;
        paused: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(a: Actor, id: string, b: Partial<z.infer<typeof erlcServerInput>>): Promise<{
        id: string;
        name: string;
        serverRef: string | null;
        description: string | null;
        logoUrl: string | null;
        guildId: string | null;
        active: boolean;
        pollSeconds: number;
        features: string[];
        webhookEnabled: boolean;
        settings: {
            criticalCommands: string[];
            blockedCommands: string[];
        };
        status: string;
        statusLabel: string;
        lastSyncAt: Date | null;
        lastError: string | null;
        lastErrorAt: Date | null;
        latencyMs: number | null;
        rateLimit: {
            blockedUntil: number | null;
            buckets: import("./erlc-client").RateState[];
        };
        hasKey: boolean;
        keyMasked: string;
        webhookPath: string | null;
        paused: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(a: Actor, id: string): Promise<void>;
    test(a: Actor, id: string): Promise<{
        server: {
            id: string;
            name: string;
            serverRef: string | null;
            description: string | null;
            logoUrl: string | null;
            guildId: string | null;
            active: boolean;
            pollSeconds: number;
            features: string[];
            webhookEnabled: boolean;
            settings: {
                criticalCommands: string[];
                blockedCommands: string[];
            };
            status: string;
            statusLabel: string;
            lastSyncAt: Date | null;
            lastError: string | null;
            lastErrorAt: Date | null;
            latencyMs: number | null;
            rateLimit: {
                blockedUntil: number | null;
                buckets: import("./erlc-client").RateState[];
            };
            hasKey: boolean;
            keyMasked: string;
            webhookPath: string | null;
            paused: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        ok: boolean;
        status: import("@enrp/shared").ErlcStatus;
        message?: string;
        latencyMs?: number;
    }>;
    reconnect(a: Actor, id: string): Promise<{
        server: {
            id: string;
            name: string;
            serverRef: string | null;
            description: string | null;
            logoUrl: string | null;
            guildId: string | null;
            active: boolean;
            pollSeconds: number;
            features: string[];
            webhookEnabled: boolean;
            settings: {
                criticalCommands: string[];
                blockedCommands: string[];
            };
            status: string;
            statusLabel: string;
            lastSyncAt: Date | null;
            lastError: string | null;
            lastErrorAt: Date | null;
            latencyMs: number | null;
            rateLimit: {
                blockedUntil: number | null;
                buckets: import("./erlc-client").RateState[];
            };
            hasKey: boolean;
            keyMasked: string;
            webhookPath: string | null;
            paused: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        ok: boolean;
        status: import("@enrp/shared").ErlcStatus;
        message?: string;
        latencyMs?: number;
    }>;
    live(id: string): Promise<{
        server: {
            id: string;
            name: string;
            serverRef: string | null;
            description: string | null;
            logoUrl: string | null;
            guildId: string | null;
            active: boolean;
            pollSeconds: number;
            features: string[];
            webhookEnabled: boolean;
            settings: {
                criticalCommands: string[];
                blockedCommands: string[];
            };
            status: string;
            statusLabel: string;
            lastSyncAt: Date | null;
            lastError: string | null;
            lastErrorAt: Date | null;
            latencyMs: number | null;
            rateLimit: {
                blockedUntil: number | null;
                buckets: import("./erlc-client").RateState[];
            };
            hasKey: boolean;
            keyMasked: string;
            webhookPath: string | null;
            paused: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        snapshot: import("./erlc.service").ErlcSnapshot | null;
        stale: boolean;
    }>;
    command(a: CadActor, id: string, b: z.infer<typeof commandBody>): Promise<{
        ok: true;
        result: string | null;
        critical: boolean;
        logId: string;
    }>;
    commands(id: string): Promise<{
        userName: string | null;
        serverId: string;
        error: string | null;
        result: string | null;
        id: string;
        createdAt: Date;
        userId: string | null;
        discordId: string | null;
        command: string;
        critical: boolean;
        ok: boolean;
    }[]>;
    /** Event-Webhook von ER:LC (öffentlich, aber nur mit gültiger Ed25519-Signatur von PRC). */
    webhook(id: string, token: string, req: AppRequest & {
        rawBody?: Buffer;
    }, ts?: string, sig?: string): Promise<{
        ok: boolean;
        duplicate: boolean;
        ignored?: undefined;
        calls?: undefined;
        events?: undefined;
    } | {
        ok: boolean;
        ignored: boolean;
        duplicate?: undefined;
        calls?: undefined;
        events?: undefined;
    } | {
        ok: boolean;
        calls: number;
        events: number;
        duplicate?: undefined;
        ignored?: undefined;
    }>;
}
declare const hitsQ: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    pageSize: z.ZodDefault<z.ZodNumber>;
    q: z.ZodOptional<z.ZodString>;
} & {
    status: z.ZodOptional<z.ZodEnum<["NEW", "REVIEW_REQUIRED", "ACKNOWLEDGED", "CONFIRMED", "REJECTED", "ENDED"]>>;
    open: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
    identified: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
    wantedId: z.ZodOptional<z.ZodString>;
    id: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    page: number;
    pageSize: number;
    id?: string | undefined;
    status?: "REJECTED" | "ENDED" | "NEW" | "REVIEW_REQUIRED" | "ACKNOWLEDGED" | "CONFIRMED" | undefined;
    wantedId?: string | undefined;
    identified?: boolean | undefined;
    open?: boolean | undefined;
    q?: string | undefined;
}, {
    id?: string | undefined;
    status?: "REJECTED" | "ENDED" | "NEW" | "REVIEW_REQUIRED" | "ACKNOWLEDGED" | "CONFIRMED" | undefined;
    wantedId?: string | undefined;
    identified?: "true" | "false" | undefined;
    open?: "true" | "false" | undefined;
    page?: number | undefined;
    pageSize?: number | undefined;
    q?: string | undefined;
}>;
declare const reviewBody: z.ZodObject<{
    decision: z.ZodEnum<["ACKNOWLEDGED", "CONFIRMED", "REJECTED"]>;
    note: z.ZodOptional<z.ZodString>;
    linkRobloxId: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    decision: "REJECTED" | "ACKNOWLEDGED" | "CONFIRMED";
    note?: string | undefined;
    linkRobloxId?: boolean | undefined;
}, {
    decision: "REJECTED" | "ACKNOWLEDGED" | "CONFIRMED";
    note?: string | undefined;
    linkRobloxId?: boolean | undefined;
}>;
/** Automatischer ER:LC-Fahndungsabgleich: Treffer ansehen (Fahndungsrecht) und prüfen (Fahndungen bearbeiten). */
export declare class WantedHitsController {
    private readonly s;
    constructor(s: ErlcWantedService);
    list(q: z.infer<typeof hitsQ>): Promise<{
        items: {
            id: string;
            serverName: string;
            erlcServerId: string | null;
            playerName: string;
            robloxUserId: string | null;
            matchType: string;
            matchLabel: string;
            identified: boolean;
            identification: string;
            reviewStatus: string;
            reviewLabel: string;
            reviewedBy: string | null;
            reviewedAt: Date | null;
            reviewNote: string | null;
            detectedAt: Date;
            sessionStartedAt: Date;
            wantedId: string | null;
            wantedNumber: string | null;
            reason: string;
            priority: string;
            wantedStatus: string | null;
            personId: string | null;
            person: {
                id: string;
                robloxUsername: string;
                robloxUserId: string | null;
            } | null;
            notify: {
                status: string;
                attempts: number;
                error: string | null;
            };
        }[];
        total: number;
        page: number;
        pageSize: number;
    }>;
    status(): Promise<{
        open: number;
        review: number;
        servers: {
            id: string;
            name: string;
            active: boolean;
            status: string;
            lastSyncAt: Date | null;
            lastError: string | null;
            lastErrorAt: Date | null;
            playersEnabled: boolean;
            joinLogsEnabled: boolean;
            wantedCheckAt: Date | null;
            wantedCheckError: string | null;
            online: number;
            players: {
                name: string;
                robloxUserId: string | null;
                wantedStars: number;
            }[];
            activeWanted: number;
        }[];
    }>;
    review(a: Actor, id: string, b: z.infer<typeof reviewBody>): Promise<{
        id: string;
        reviewStatus: string;
        identified: boolean;
        robloxIdLinked: boolean;
    }>;
}
export {};
