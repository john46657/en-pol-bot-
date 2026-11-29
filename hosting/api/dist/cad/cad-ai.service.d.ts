import { AuditService } from '../audit/audit.service';
import { CadService, type CadActor } from './cad.service';
import { CadConfigService } from './cad-config.service';
/** Antwort-Schema für den KI-Einsatzassistenten (Gemini-Format; geprüft wird trotzdem serverseitig). */
export declare const CAD_AI_SCHEMA: {
    readonly type: "OBJECT";
    readonly properties: {
        readonly zusammenfassung: {
            readonly type: "STRING";
        };
        readonly prioritaet: {
            readonly type: "STRING";
            readonly nullable: true;
        };
        readonly einsatzart: {
            readonly type: "STRING";
            readonly nullable: true;
        };
        readonly stichwort: {
            readonly type: "STRING";
            readonly nullable: true;
        };
        readonly einheiten: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "OBJECT";
                readonly properties: {
                    readonly rufname: {
                        readonly type: "STRING";
                    };
                    readonly begruendung: {
                        readonly type: "STRING";
                    };
                };
                readonly required: readonly ["rufname", "begruendung"];
            };
        };
        readonly naechste_schritte: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly funkspruch: {
            readonly type: "STRING";
            readonly nullable: true;
        };
        readonly hinweise: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
    };
    readonly required: readonly ["zusammenfassung", "prioritaet", "einsatzart", "stichwort", "einheiten", "naechste_schritte", "funkspruch", "hinweise"];
};
export interface CadAiSuggestion {
    incidentId: string;
    number: string;
    generatedAt: string;
    model: string;
    summary: string;
    nextSteps: string[];
    radio: string | null;
    notes: string[];
    priority: {
        key: string;
        label: string;
    } | null;
    type: {
        key: string;
        label: string;
    } | null;
    keyword: string | null;
    units: {
        id: string;
        callsign: string;
        reason: string;
        distance: number | null;
    }[];
}
/**
 * KI-Einsatzassistent: schlägt für einen Einsatz Einstufung, Einheiten, nächste Schritte und einen Funkspruch vor.
 * Ändert selbst nichts – übernommen wird nur, was der Disponent anklickt (über die normalen CAD-Aktionen mit deren Rechten).
 * An die KI gehen Einsatzdaten und Rufnamen, keine Namen von Beamten.
 */
export declare class CadAiService {
    private readonly cad;
    private readonly cfg;
    private readonly audit;
    private readonly ai;
    /** kurzzeitig zwischengespeichert, solange sich der Einsatz nicht ändert (Schutz vor Mehrfachklicks) */
    private readonly cache;
    private readonly inflight;
    constructor(cad: CadService, cfg: CadConfigService, audit: AuditService);
    state(): {
        available: boolean;
        reason: string | null;
        model: string;
        usedToday: number;
        dailyLimit: number;
    };
    suggest(actor: CadActor, id: string, force?: boolean): Promise<CadAiSuggestion>;
}
