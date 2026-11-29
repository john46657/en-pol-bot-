import { z } from 'zod';
/**
 * KI-Lageeinschätzung für den Lageassistenten. Die KI bekommt ausschließlich die bereits erfassten Lagedaten
 * (ohne Namen von Beamten) und soll daraus eine kurze Einschätzung mit Prioritäten und Empfehlungen ableiten.
 * Sie entscheidet nichts und verändert nichts – die Führung bewertet selbst.
 */
export declare const SITUATION_LEVELS: readonly ["RUHIG", "ERHOEHT", "ANGESPANNT", "KRITISCH"];
export type SituationLevel = (typeof SITUATION_LEVELS)[number];
export declare const SITUATION_AI_SCHEMA: {
    readonly type: "OBJECT";
    readonly properties: {
        readonly lage: {
            readonly type: "STRING";
            readonly enum: readonly ["RUHIG", "ERHOEHT", "ANGESPANNT", "KRITISCH"];
        };
        readonly zusammenfassung: {
            readonly type: "STRING";
        };
        readonly prioritaeten: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "OBJECT";
                readonly properties: {
                    readonly titel: {
                        readonly type: "STRING";
                    };
                    readonly begruendung: {
                        readonly type: "STRING";
                    };
                    readonly bezug: {
                        readonly type: "STRING";
                        readonly nullable: true;
                    };
                };
                readonly required: readonly ["titel", "begruendung", "bezug"];
            };
        };
        readonly risiken: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly empfehlungen: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly datenluecken: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
    };
    readonly required: readonly ["lage", "zusammenfassung", "prioritaeten", "risiken", "empfehlungen", "datenluecken"];
};
export declare const situationAiResultSchema: z.ZodObject<{
    lage: z.ZodEffects<z.ZodEnum<["RUHIG", "ERHOEHT", "ANGESPANNT", "KRITISCH"]>, "RUHIG" | "ERHOEHT" | "ANGESPANNT" | "KRITISCH", unknown>;
    zusammenfassung: z.ZodEffects<z.ZodString, string, string>;
    prioritaeten: z.ZodEffects<z.ZodArray<z.ZodObject<{
        titel: z.ZodEffects<z.ZodString, string, string>;
        begruendung: z.ZodEffects<z.ZodString, string, string>;
        bezug: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string | null, string | null | undefined>;
    }, "strip", z.ZodTypeAny, {
        begruendung: string;
        titel: string;
        bezug: string | null;
    }, {
        begruendung: string;
        titel: string;
        bezug?: string | null | undefined;
    }>, "many">, {
        begruendung: string;
        titel: string;
        bezug: string | null;
    }[], {
        begruendung: string;
        titel: string;
        bezug?: string | null | undefined;
    }[]>;
    risiken: z.ZodEffects<z.ZodArray<z.ZodUnknown, "many">, string[], unknown[]>;
    empfehlungen: z.ZodEffects<z.ZodArray<z.ZodUnknown, "many">, string[], unknown[]>;
    datenluecken: z.ZodDefault<z.ZodEffects<z.ZodArray<z.ZodUnknown, "many">, string[], unknown[]>>;
}, "strip", z.ZodTypeAny, {
    zusammenfassung: string;
    lage: "RUHIG" | "ERHOEHT" | "ANGESPANNT" | "KRITISCH";
    prioritaeten: {
        begruendung: string;
        titel: string;
        bezug: string | null;
    }[];
    risiken: string[];
    empfehlungen: string[];
    datenluecken: string[];
}, {
    zusammenfassung: string;
    prioritaeten: {
        begruendung: string;
        titel: string;
        bezug?: string | null | undefined;
    }[];
    risiken: unknown[];
    empfehlungen: unknown[];
    lage?: unknown;
    datenluecken?: unknown[] | undefined;
}>;
export type SituationAiResult = z.infer<typeof situationAiResultSchema>;
export declare function parseSituationAi(text: string): {
    ok: true;
    result: SituationAiResult;
} | {
    ok: false;
    error: string;
};
export declare const SITUATION_AI_SYSTEM_PROMPT: string;
/** Lage als kompaktes JSON für die KI – ohne Namen von Beamten, gekürzt auf `maxChars`. */
export declare function buildSituationAiInput(o: SituationOverviewLike, maxChars: number): {
    text: string;
    truncated: boolean;
};
/** Lesbarer Abschnitt für den gespeicherten Lagebericht. */
export declare const SITUATION_LEVEL_LABEL: Record<SituationLevel, string>;
export declare function renderSituationAi(r: SituationAiResult, meta: {
    model: string;
    at: string;
}): string;
/** Nur die Felder, die für die KI-Eingabe gebraucht werden (entkoppelt vom Rückgabetyp des Service). */
export interface SituationOverviewLike {
    generatedAt: string;
    incidents: {
        total: number;
        unassigned: number;
        byPriority: Record<string, number>;
        byStatus: Record<string, number>;
        items: {
            number: string;
            title: string;
            priorityLabel: string;
            statusLabel: string;
            location: string | null;
            units: string[];
            ageMinutes: number;
            hasPosition: boolean;
            errors: {
                message: string;
            }[];
        }[];
    };
    units: {
        total: number;
        byStatus: Record<string, number>;
        assigned: {
            callsign: string;
            current: {
                number: string;
            } | null;
            crew: string[];
        }[];
        unassigned: {
            callsign: string;
            statusLabel: string;
        }[];
    };
    officers: {
        onDuty: number;
        available: number;
        byStatus: Record<string, number>;
    };
    wanted: {
        total: number;
        byPriority: Record<string, number>;
        hitsToReview: number;
        expiringSoon: {
            number: string | null;
            reason: string;
        }[];
    };
    reports: {
        byStatus: Record<string, number>;
        incomplete: unknown[];
    };
    calls: {
        open: number;
        withoutIncident: number;
        withoutPosition: number;
        servers: {
            name: string;
            status: string;
        }[];
        items: {
            callNumber: number;
            description: string | null;
            location: string | null;
            incident: string | null;
        }[];
    } | null;
    disruptions: {
        items: {
            source: string;
            sourceName: string | null;
            step: string | null;
            message: string;
            count: number;
            acknowledgedAt: Date | string | null;
        }[];
    };
    tasks: {
        items: {
            label: string;
            count: number;
        }[];
    };
    critical: {
        text: string;
    }[];
}
