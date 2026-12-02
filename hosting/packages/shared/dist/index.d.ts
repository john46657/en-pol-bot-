import { z } from 'zod';

/** Zentraler Permission-Katalog. Einzige Quelle der Wahrheit für Backend und Frontend. */
declare const PERMISSION_CATALOG: {
    /** `dashboard.<bereich>.view`: Sichtbarkeit ganzer Bereiche im Menü und auf der Startseite (zusätzlich zur Modul-Permission). */
    readonly dashboard: readonly ["view", "customize", "tickets.view", "applications.view", "team.view", "offices.view", "voice.view", "radio.view", "teamchance.view", "logs.view", "settings.view", "cad.view"];
    readonly team: readonly ["view", "manage"];
    readonly dispatch: readonly ["view", "create", "edit", "assign", "close", "manage"];
    /** CAD-Leitstelle + ER:LC-Integration (deny-by-default; kritische ER:LC-Befehle brauchen ein eigenes Recht). */
    readonly cad: readonly ["view", "create_incident", "edit_incident", "close_incident", "assign_unit", "manage_units", "view_persons", "view_vehicles", "manage_map", "view_erlc", "manage_erlc", "erlc_command", "erlc_command_critical", "manage_cross_server", "view_logs", "manage_settings", "radio", "handover", "view_stats"];
    readonly incidents: readonly ["view", "create", "edit", "close", "delete"];
    readonly persons: readonly ["view", "create", "edit", "archive", "merge"];
    readonly vehicles: readonly ["view", "create", "edit", "archive"];
    /** Polizeifahrzeuge (Live aus ER:LC + Modellkatalog); edit = Status/Notizen/Tags/Kennung, assign = Einheit zuweisen */
    readonly fleet: readonly ["view", "view_details", "edit", "assign", "manage_catalog", "manage"];
    readonly reports: readonly ["view", "create", "edit", "submit", "review", "approve", "reject", "archive"];
    readonly tickets: readonly ["view", "create", "edit", "void"];
    readonly complaints: readonly ["view", "create", "assign", "investigate", "resolve", "close"];
    readonly wanted: readonly ["view", "create", "edit", "activate", "clear"];
    /** view_sensitive: geschützte Daten (Verwarnungen, interne Notizen, Abwesenheitsgründe, Historie) */
    readonly personnel: readonly ["view", "view_sensitive", "create", "edit", "delete", "promote", "discipline", "view_unit", "notes_view", "notes_create", "notes_confidential", "documents"];
    /** Qualifikationsregister (Personalakte 2.0): view = ansehen, grant = vergeben/bestätigen, revoke = ruhen lassen/entziehen, manage = Katalog verwalten */
    readonly qualification: readonly ["view", "grant", "revoke", "manage"];
    /** Beförderungssystem; `request` = für sich selbst beantragen (Discord/Dashboard), `create` = für andere */
    readonly promotion: readonly ["view", "create", "edit", "review", "approve", "reject", "execute", "manage_ranks", "manage_requirements", "view_history", "manage_settings", "manage", "request"];
    /** Versetzungen zwischen Abteilungen; `request` = eigene Versetzung beantragen, `review` = prüfen/Rückfragen stellen */
    readonly transfer: readonly ["view", "create", "approve", "reject", "request", "review"];
    /** Ausbildungen und Zertifikate */
    readonly training: readonly ["view", "create", "manage", "materials"];
    /** Prüfungen */
    readonly exam: readonly ["view", "create", "manage", "grade", "conduct", "results"];
    readonly warning: readonly ["view", "create", "manage"];
    readonly awards: readonly ["view", "create", "manage"];
    /** Dienstnummern-System */
    readonly dienstnummer: readonly ["view", "create", "assign", "edit", "release", "block", "history", "manage_ranges", "manage_settings"];
    readonly leave: readonly ["view", "request", "manage"];
    readonly applications: readonly ["view", "review", "decide", "delete", "auto_assign_dienstnummer"];
    readonly academy: readonly ["view", "manage"];
    readonly sek: readonly ["view", "report", "manage"];
    readonly qualifications: readonly ["view", "decide", "delete", "manage"];
    readonly ticket: readonly ["view", "create", "claim", "close", "reopen", "delete", "add_user", "remove_user", "change_status", "change_priority", "change_category", "rename", "move", "lock", "escalate", "transcript", "transcript_delete", "internal_notes", "rate", "manage", "settings", "assign", "archive", "change_department", "transcript_export", "transcript_manage", "departments", "audit", "bypass_limits", "forward", "remind", "automation"];
    /**
     * Funk-Whitelist für den externen Funkdienst: view = ansehen, grant = freischalten/verlängern/aktivieren, suspend = sperren
     * und entsperren, remove = Freigabe entziehen/archivieren, requests = Anträge bearbeiten, roles = Rollenregeln,
     * integration = Funkdienst-Anbindung (Zugangsdaten), logs = Änderungsprotokoll.
     */
    readonly radiowhitelist: readonly ["view", "grant", "suspend", "remove", "requests", "roles", "integration", "logs"];
    /** Funk-Codes (Liste der Funkcodes, z. B. 10-4) */
    readonly radio: readonly ["view", "manage"];
    /** Team-Chance: Bewerbungsphase für das Team öffnen/schließen */
    readonly teamchance: readonly ["view", "manage"];
    /** Tages-/Wochenberichte nach Vorlagen (Dashboard + Discord) */
    readonly dutyreports: readonly ["view", "create", "view_all", "edit_all", "review", "manage"];
    readonly communication: readonly ["view", "send", "moderate"];
    /** Statistiken: view = Übersicht, leaderboard = Ranglisten, personal_all = Statistiken aller Personen, export = CSV-Export */
    readonly analytics: readonly ["view", "leaderboard", "personal_all", "export"];
    /** Schichtplanung (geplante Schichten; die Stempeluhr bleibt unter `team`): view = Plan sehen, signup = selbst an-/abmelden, manage = planen/zuweisen/veröffentlichen */
    readonly shiftplan: readonly ["view", "signup", "manage"];
    /** Zentraler Kalender: view = Termine sehen und teilnehmen, manage = Termine anlegen/ändern/absagen */
    readonly calendar: readonly ["view", "manage"];
    /** Besprechungen: view = eigene/öffentliche sehen, organize = anlegen/Teilnehmer/Anwesenheit, minutes = Protokolle schreiben, view_private = private Protokolle lesen */
    readonly meetings: readonly ["view", "organize", "minutes", "view_private"];
    /** Ankündigungsmanager (Discord): create = Entwürfe, publish = veröffentlichen/planen/zurückziehen, mention = Rollen erwähnen (nie @everyone) */
    readonly announce: readonly ["view", "create", "publish", "mention", "manage"];
    /** Dokumentenverwaltung: upload = hochladen/neue Version, manage = Kategorien/Zugriff/Archiv/Wiederherstellen, confidential = vertrauliche Dokumente */
    readonly documents: readonly ["view", "upload", "manage", "confidential"];
    /** Zentrale Benachrichtigungen: manage = Systemmeldungen und Zustellregeln (persönliche Einstellungen braucht kein Recht) */
    readonly notifications: readonly ["manage"];
    readonly audit: readonly ["view", "export"];
    readonly studio: readonly ["view", "manage"];
    readonly settings: readonly ["view", "manage"];
    readonly users: readonly ["view", "manage"];
    readonly roles: readonly ["view", "manage"];
    /** Multi-Server: Server-Stammdaten/Mitgliedschaften (Registrierung, Deaktivierung, Archivierung nur globale Systemadministratoren) */
    readonly servers: readonly ["view", "manage"];
    /** Organigramm: view = ansehen, edit = Einheiten bearbeiten/Personen zuordnen, hierarchy = Struktur (übergeordnete Einheit, Führung) ändern */
    readonly org: readonly ["view", "edit", "hierarchy"];
    /** Backup-Center: Daten-Backups enthalten alle Server – zusätzlich nur für globale Systemadministratoren. */
    readonly backup: readonly ["view", "create", "download", "verify", "archive", "restore", "settings"];
    /** Hilfe-Center (Wissensdatenbank): view = veröffentlichte Artikel lesen, manage = Artikel/Kategorien bearbeiten (auch Entwürfe) */
    readonly help: readonly ["view", "manage"];
    /** Module je Server an/aus und deren Einstellungen */
    readonly modules: readonly ["view", "manage"];
    /**
     * Discord Message Builder: view = Editor öffnen, create = Entwürfe/Nachrichten erstellen, templates_* = Vorlagen,
     * send = über den Bot senden, history = Versandhistorie, channels = erlaubte Kanäle festlegen, webhooks = Webhooks verwalten
     * und darüber senden, roles = Buttons/Menüs, die Discord-Rollen vergeben, edit = eigene gesendete Discord-Nachrichten laden und
     * bearbeiten, edit_others = auch Nachrichten anderer Nutzer (und per Link geladene) bearbeiten.
     */
    readonly messagebuilder: readonly ["view", "create", "templates_create", "templates_edit", "templates_delete", "send", "history", "channels", "webhooks", "roles", "edit", "edit_others"];
    /** Lageassistent: view = Lageübersicht ansehen, create = Lageberichte erzeugen und speichern */
    readonly situation: readonly ["view", "create"];
    /** Digitale Beamtenlaufbahn: chronologische Personalhistorie einsehen (Beförderungen, Versetzungen, Prüfungen, Dienstzeiten …) */
    readonly career: readonly ["view"];
    /** Vorgangsverknüpfung: view = Vorgänge und Verknüpfungen sehen, manage = Vorgänge anlegen, Datensätze verknüpfen/lösen, Duplikate prüfen */
    readonly cases: readonly ["view", "manage"];
    /** Qualitätsprüfer: view = Prüfungen ausführen und Ergebnisse sehen, exception = begründete Ausnahmen dokumentieren, manage = Prüfregeln/Pflicht vor Abschluss einstellen */
    readonly quality: readonly ["view", "exception", "manage"];
    /** Personalbedarfs- und Aktivitätsprognose (sensible Personaldaten, nur Führungskräfte) */
    readonly forecast: readonly ["view"];
    /** Technische Überwachung: view = API-/Synchronisierungsstatus und Störungen, manage = Störungen quittieren, Wiederholung anstoßen, Alarmschwellen */
    readonly integrations: readonly ["view", "manage"];
};
type Catalog = typeof PERMISSION_CATALOG;
type PermissionKey = {
    [M in keyof Catalog]: `${M & string}.${Catalog[M][number]}`;
}[keyof Catalog];
declare const ALL_PERMISSIONS: readonly PermissionKey[];
declare const isPermissionKey: (v: string) => v is PermissionKey;
type Effect = 'ALLOW' | 'DENY';
interface PermissionGrant {
    permission: string;
    effect: Effect;
    /** Rang der Rolle, aus der das Recht stammt (Priorität: kleiner = höher). Ohne Angabe: alle gleichrangig. */
    rank?: number;
}
type ResolutionSource = 'USER_DENY' | 'USER_ALLOW' | 'ROLE_DENY' | 'ROLE_ALLOW' | 'DEFAULT_DENY';
interface Resolution {
    allowed: boolean;
    source: ResolutionSource;
}
interface PermissionContext {
    /** Explizite Einzel-Overrides des Benutzers. */
    userOverrides: readonly PermissionGrant[];
    /** Grants aus allen Rollen und Gruppen des Benutzers. */
    roleGrants: readonly PermissionGrant[];
}
/**
 * Zentrale Auflösung (Spezifikation §12):
 * 1. User DENY  2. User ALLOW  3. Role/Group DENY  4. Role/Group ALLOW  5. Default DENY
 * Bei Rollen entscheidet (wie bei Discord) die HÖCHSTE Rolle, die das Recht überhaupt setzt: ein ✕ in einer niedrigeren Rolle
 * (z. B. „Azubi“) nimmt einer höheren Rolle (z. B. „Leitung“) nichts weg. Innerhalb derselben Rolle schlägt DENY das ALLOW.
 * Ein Wildcard `module.*` im Grant gilt für alle Aktionen des Moduls; `*` für alles.
 */
declare function resolvePermission(ctx: PermissionContext, permission: string): Resolution;
declare function grantMatches(grant: string, permission: string): boolean;
declare const can: (ctx: PermissionContext, permission: string) => boolean;
/** Berechnet die effektive Menge erlaubter Katalog-Permissions (für Frontend-UI-Hinweise). */
declare function effectivePermissions(ctx: PermissionContext): PermissionKey[];
/**
 * Bereichs-Sichtbarkeit → Modul-Rechte, die zusammen mit dem Bereich vergeben werden (Startrollen, Migration).
 * Ein Menüpunkt erscheint nur mit Bereichs-Recht UND Modul-Recht; die API prüft immer das Modul-Recht.
 */
declare const AREA_PERMISSIONS: Record<string, readonly string[]>;
/** Bereichs-Rechte, die zu einer Grant-Liste passen (wer `ticket.view` hat, sieht auch den Ticket-Bereich). */
declare function areaGrantsFor(grants: readonly string[]): string[];
/**
 * Darf jemand mit `holder`-Rechten eine Berechtigung `grant` weitergeben? Nur was man selbst besitzt
 * (ein Wildcard nur, wenn man alle davon erfassten Rechte hat) – verhindert Rechteausweitung über den Rollen-Editor.
 */
declare function canDelegate(holder: PermissionContext, grant: string): boolean;

/** Zentrale Statusdefinitionen und erlaubte Übergänge. Nicht im Code verstreut hartcodieren. */
type TransitionMap<S extends string> = Readonly<Record<S, readonly S[]>>;
declare const DISPATCH_STATUSES: readonly ["NEW", "ACKNOWLEDGED", "ASSIGNED", "EN_ROUTE", "ON_SCENE", "PROCESSING", "CLEARING", "CLOSED", "CANCELLED"];
type DispatchStatus = (typeof DISPATCH_STATUSES)[number];
declare const DISPATCH_TRANSITIONS: TransitionMap<DispatchStatus>;
declare const PRIORITIES: readonly ["LOW", "MEDIUM", "HIGH", "URGENT", "CRITICAL"];
type Priority = (typeof PRIORITIES)[number];
declare const UNIT_STATUSES: readonly ["AVAILABLE", "BUSY", "EN_ROUTE", "ON_SCENE", "UNAVAILABLE", "OFF_DUTY"];
type UnitStatus = (typeof UNIT_STATUSES)[number];
declare const DUTY_STATUSES: readonly ["OFF_DUTY", "ON_DUTY", "BREAK", "TRAINING", "ADMINISTRATIVE"];
type DutyStatus = (typeof DUTY_STATUSES)[number];
declare const REPORT_TYPES: readonly ["INCIDENT", "PATROL", "TRAFFIC", "ARREST", "CITATION", "COLLISION", "INVESTIGATION", "GENERAL"];
type ReportType = (typeof REPORT_TYPES)[number];
declare const REPORT_STATUSES: readonly ["DRAFT", "SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "ARCHIVED"];
type ReportStatus = (typeof REPORT_STATUSES)[number];
declare const REPORT_TRANSITIONS: TransitionMap<ReportStatus>;
declare const TICKET_STATUSES: readonly ["ISSUED", "PAID", "VOID"];
type TicketStatus = (typeof TICKET_STATUSES)[number];
declare const TICKET_TRANSITIONS: TransitionMap<TicketStatus>;
declare const COMPLAINT_STATUSES: readonly ["RECEIVED", "SCREENING", "ASSIGNED", "INVESTIGATION", "REVIEW", "RESOLVED", "CLOSED"];
type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];
declare const COMPLAINT_TRANSITIONS: TransitionMap<ComplaintStatus>;
declare const WANTED_STATUSES: readonly ["ACTIVE", "CLEARED", "CANCELLED", "EXPIRED", "ARCHIVED"];
type WantedStatus = (typeof WANTED_STATUSES)[number];
declare const WANTED_TRANSITIONS: TransitionMap<WantedStatus>;
declare const APPLICATION_STATUSES: readonly ["SUBMITTED", "SCREENING", "INTERVIEW", "PENDING_DECISION", "ACCEPTED", "REJECTED", "WITHDRAWN"];
type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
declare const APPLICATION_TRANSITIONS: TransitionMap<ApplicationStatus>;
declare const ROBLOX_VERIFICATION_STATUSES: readonly ["UNVERIFIED", "VERIFIED", "FAILED", "MANUAL"];
type RobloxVerificationStatus = (typeof ROBLOX_VERIFICATION_STATUSES)[number];
declare class InvalidTransitionError extends Error {
    readonly from: string;
    readonly to: string;
    constructor(from: string, to: string);
}
declare const canTransition: <S extends string>(map: TransitionMap<S>, from: S, to: S) => boolean;
declare function assertTransition<S extends string>(map: TransitionMap<S>, from: S, to: S): void;

/** Roblox-User-IDs sind positive Ganzzahlen (als String gespeichert, um Präzisionsverlust zu vermeiden). */
declare const isValidRobloxUserId: (v: string) => boolean;

/**
 * Ticket-System: gemeinsame Kataloge (Aktionen, Fragetypen, Platzhalter) und Hilfsfunktionen.
 * Kategorien, Status, Prioritäten, Texte, Rollen usw. liegen ausschließlich in der Datenbank (Dashboard).
 */
/** Alle Ticket-Aktionen mit Standard-Button und benötigtem Recht. `state`: wann der Button am Ticket erscheint. */
declare const TICKET_ACTIONS: {
    readonly close: {
        readonly label: "Schließen";
        readonly emoji: "🔒";
        readonly style: "danger";
        readonly state: "open";
        readonly permission: "ticket.close";
    };
    /** Team fragt den Ersteller, ob das Ticket geschlossen werden kann (wie GalaxyBot „Close-Request“). */
    readonly close_request: {
        readonly label: "Schließen anfragen";
        readonly emoji: "❓";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.close";
    };
    readonly reopen: {
        readonly label: "Wieder öffnen";
        readonly emoji: "🔓";
        readonly style: "success";
        readonly state: "closed";
        readonly permission: "ticket.reopen";
    };
    readonly claim: {
        readonly label: "Übernehmen";
        readonly emoji: "👤";
        readonly style: "primary";
        readonly state: "open";
        readonly permission: "ticket.claim";
    };
    readonly unclaim: {
        readonly label: "Freigeben";
        readonly emoji: "↩️";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.claim";
    };
    readonly add_user: {
        readonly label: "Hinzufügen";
        readonly emoji: "➕";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.add_user";
    };
    readonly remove_user: {
        readonly label: "Entfernen";
        readonly emoji: "➖";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.remove_user";
    };
    readonly priority: {
        readonly label: "Priorität";
        readonly emoji: "🔔";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.change_priority";
    };
    readonly status: {
        readonly label: "Status";
        readonly emoji: "🏷️";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.change_status";
    };
    readonly category: {
        readonly label: "Kategorie";
        readonly emoji: "🗂️";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.change_category";
    };
    readonly rename: {
        readonly label: "Umbenennen";
        readonly emoji: "✏️";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.rename";
    };
    readonly move: {
        readonly label: "Verschieben";
        readonly emoji: "📁";
        readonly style: "secondary";
        readonly state: "both";
        readonly permission: "ticket.move";
    };
    readonly transcript: {
        readonly label: "Transcript";
        readonly emoji: "📋";
        readonly style: "secondary";
        readonly state: "both";
        readonly permission: "ticket.transcript";
    };
    readonly lock: {
        readonly label: "Sperren";
        readonly emoji: "⛔";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.lock";
    };
    readonly unlock: {
        readonly label: "Entsperren";
        readonly emoji: "✅";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.lock";
    };
    readonly escalate: {
        readonly label: "Eskalieren";
        readonly emoji: "🟠";
        readonly style: "danger";
        readonly state: "open";
        readonly permission: "ticket.escalate";
    };
    readonly note: {
        readonly label: "Notiz";
        readonly emoji: "🗒️";
        readonly style: "secondary";
        readonly state: "both";
        readonly permission: "ticket.internal_notes";
    };
    readonly rating: {
        readonly label: "Bewertung";
        readonly emoji: "⭐";
        readonly style: "secondary";
        readonly state: "closed";
        readonly permission: "ticket.rate";
    };
    readonly delete: {
        readonly label: "Löschen";
        readonly emoji: "🗑️";
        readonly style: "danger";
        readonly state: "closed";
        readonly permission: "ticket.delete";
    };
    /** Ticket-Ersteller an eine ausstehende Antwort erinnern (Nachricht im Ticket + DM). */
    readonly remind: {
        readonly label: "Ersteller erinnern";
        readonly emoji: "⏰";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.remind";
    };
    /** Weiterleiten an ein Teammitglied, eine Team-Rolle oder eine andere Kategorie (Verlauf bleibt erhalten). */
    readonly forward: {
        readonly label: "Weiterleiten";
        readonly emoji: "📨";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.forward";
    };
    /** Automatisierungen für dieses Ticket pausieren / dauerhaft ausschalten / wieder einschalten. */
    readonly automation: {
        readonly label: "Automatik";
        readonly emoji: "⚙️";
        readonly style: "secondary";
        readonly state: "open";
        readonly permission: "ticket.automation";
    };
};
type TicketAction = keyof typeof TICKET_ACTIONS;
declare const TICKET_ACTION_KEYS: TicketAction[];
type ButtonStyleName = 'primary' | 'secondary' | 'success' | 'danger';
/** Konfiguration eines Buttons am Ticket (pro Kategorie im Dashboard). */
interface TicketButtonConfig {
    action: TicketAction;
    label: string;
    emoji?: string;
    style: ButtonStyleName;
    enabled: boolean;
}
/** Aktionen, die es nicht (mehr) als Button am Ticket gibt – alte gespeicherte Buttons werden ausgeblendet. */
declare const NO_TICKET_BUTTON: readonly TicketAction[];
declare const ticketButtonsOf: <T extends {
    action: string;
}>(buttons: T[]) => T[];
declare const defaultTicketButtons: () => TicketButtonConfig[];
declare const QUESTION_TYPES: {
    readonly SHORT: "Kurze Antwort";
    readonly LONG: "Lange Antwort";
    readonly YESNO: "Ja/Nein";
    readonly SELECT: "Auswahl";
    readonly MULTI: "Mehrere Optionen";
    readonly CHECKBOX: "Kontrollkästchen (Bestätigung)";
    readonly NUMBER: "Zahl";
    readonly DATE: "Datum";
    readonly FILE: "Anhang / Screenshot";
};
type QuestionType = keyof typeof QUESTION_TYPES;
interface TicketQuestion {
    id: string;
    label: string;
    type: QuestionType;
    required: boolean;
    options: string[];
    placeholder?: string;
    /** Beschreibung unter der Frage; Zeichenlimit für Text-Antworten (wie GalaxyBot). */
    description?: string;
    minLength?: number;
    maxLength?: number;
    /** Zahlenfeld: kleinster/größter Wert; Anhang: höchstens so viele Dateien (`max`). */
    min?: number;
    max?: number;
    /** false = Feld deaktiviert (wird nicht abgefragt, bleibt aber in der Formular-Version erhalten). */
    enabled?: boolean;
}
declare const CLAIM_MODES: {
    readonly SINGLE: "Nur ein Bearbeiter";
    readonly MULTI: "Mehrere Bearbeiter";
    readonly PRIMARY: "Hauptbearbeiter + Helfer";
};
type ClaimMode = keyof typeof CLAIM_MODES;
declare const CLOSE_REASON_MODES: {
    readonly NONE: "Kein Grund";
    readonly OPTIONAL: "Grund optional";
    readonly REQUIRED: "Grund erforderlich";
};
type CloseReasonMode = keyof typeof CLOSE_REASON_MODES;
declare const CLOSE_REASON_SOURCES: {
    readonly PRESET: "Feste Gründe";
    readonly CUSTOM: "Eigener Grund";
    readonly BOTH: "Beides";
};
type CloseReasonSource = keyof typeof CLOSE_REASON_SOURCES;
declare const STATUS_KINDS: {
    readonly OPEN: "Offen (aktiv)";
    readonly CLOSED: "Geschlossen";
    readonly ARCHIVED: "Archiviert";
};
type StatusKind = keyof typeof STATUS_KINDS;
/** Platzhalter für alle Ticket-Texte (Dashboard zeigt diese Liste). */
declare const TICKET_PLACEHOLDERS: {
    readonly '{user}': "Erwähnung des Ticket-Erstellers (@User)";
    readonly '{username}': "Discord-Name des Erstellers";
    readonly '{user_id}': "Discord-ID des Erstellers";
    readonly '{ticket_id}': "Ticket-Nummer, z. B. 0042";
    readonly '{ticket_ref}': "Dauerhafte Ticket-ID, z. B. EMD-000042";
    readonly '{category}': "Name der Ticket-Kategorie";
    readonly '{staff}': "Bearbeiter (Erwähnungen) bzw. „niemand“";
    readonly '{status}': "Aktueller Status";
    readonly '{priority}': "Aktuelle Priorität";
    readonly '{reason}': "Schließungsgrund";
    readonly '{closed_by}': "Wer geschlossen hat";
    readonly '{created_at}': "Erstellt am (Datum + Uhrzeit)";
    readonly '{closed_at}': "Geschlossen am (Datum + Uhrzeit)";
    readonly '{channel}': "Ticket-Channel (#…)";
    readonly '{actor}': "Wer die Aktion ausgelöst hat (@…)";
};
type TicketVars = Partial<Record<keyof typeof TICKET_PLACEHOLDERS, string>>;
/** Ersetzt bekannte Platzhalter; unbekannte bleiben stehen (Tippfehler fallen so auf). */
declare function renderTicketText(text: string, vars: TicketVars): string;
/** Channel-Name aus dem Format der Kategorie (Discord: klein, a-z 0-9 - _, max. 100 Zeichen). */
declare function ticketChannelName(format: string, vars: TicketVars): string;
declare const ticketNumber: (n: number) => string;
interface EmbedSpec {
    title?: string;
    description?: string;
    color?: number;
    url?: string;
    thumbnail?: string;
    image?: string;
    footer?: string;
    footerIcon?: string;
    author?: string;
    authorIcon?: string;
    fields?: {
        name: string;
        value: string;
        inline?: boolean;
    }[];
    timestamp?: string;
}
interface ComponentButton {
    id: string;
    label: string;
    emoji?: string;
    style: ButtonStyleName;
    url?: string;
    disabled?: boolean;
}
interface ComponentSelect {
    id: string;
    placeholder: string;
    kind?: 'string' | 'user' | 'role';
    min?: number;
    max?: number;
    options?: {
        label: string;
        value: string;
        description?: string;
        emoji?: string;
    }[];
}
/** Bilder in Embeds dürfen `media:<id>` sein (hochgeladene Datei – der Bot lädt sie und hängt sie an). `reactions`: Emojis, die der Bot nach dem Senden setzt. */
interface MessageSpec {
    content?: string;
    embeds?: EmbedSpec[];
    buttons?: ComponentButton[];
    select?: ComponentSelect; /** weitere Auswahlmenüs (je eine Reihe, z. B. Panels mit mehr als 25 Kategorien) */
    selects?: ComponentSelect[];
    mentionUsers?: string[];
    mentionRoles?: string[];
    reactions?: string[]; /** beim ersten Senden einen Thread mit diesem Namen starten */
    thread?: string;
}
type TicketEffect = {
    type: 'create';
    ticketId: string;
    guildId: string;
    name: string;
    parentId?: string | null;
    viewers: {
        id: string;
        kind: 'user' | 'role';
        send: boolean;
    }[];
    topic: string;
    messages: MessageSpec[];
    control: MessageSpec;
} | {
    type: 'access';
    channelId: string;
    targetId: string;
    kind: 'user' | 'role';
    view: boolean | null;
    send?: boolean;
} | {
    type: 'rename';
    channelId: string;
    name: string;
} | {
    type: 'move';
    channelId: string;
    parentId: string | null;
} | {
    type: 'post';
    channelId: string;
    message: MessageSpec;
} | {
    type: 'control';
    ticketId: string;
    channelId: string;
    messageId: string | null;
    message: MessageSpec;
} | {
    type: 'dm';
    userId: string;
    message: MessageSpec;
} | {
    type: 'transcript';
    transcriptId: string;
    channelIds: string[];
    userId?: string | null;
    filename: string;
    message?: MessageSpec;
} | {
    type: 'delete';
    channelId: string;
    delayMs: number;
} | {
    type: 'panel';
    panelId: string;
    channelId: string;
    messageId: string | null;
    message: MessageSpec;
};

/**
 * Bewerbungsfragen (Polizei-Bewerbung und Qualifikationen) – wie bei Appy:
 * Text, Auswahl (Multiple choice), Rollen-Auswahl oder Roblox-Benutzer (wird bei Roblox gesucht und geprüft).
 */
declare const FORM_QUESTION_TYPES: {
    readonly TEXT: "Text";
    readonly CHOICE: "Multiple choice";
    readonly ROLE: "Role select";
    readonly ROBLOX: "Roblox User";
};
/** Gültiger Roblox-Benutzername (3–20 Zeichen, Buchstaben/Ziffern/_). */
declare const ROBLOX_NAME: RegExp;
/** Fragen ohne Auswahl-Optionen (freie Eingabe). */
declare const isInputQuestion: (t: FormQuestionType | undefined) => t is "TEXT" | "ROBLOX" | undefined;
type FormQuestionType = keyof typeof FORM_QUESTION_TYPES;
/** Auswahl-Option; bei Rollen-Auswahl mit der Discord-Rolle, die bei Annahme vergeben wird. */
interface FormOption {
    label: string;
    roleId?: string;
}
interface FormField {
    key: string;
    label: string;
    required: boolean;
    maxLength: number;
    type?: FormQuestionType;
    minLength?: number;
    options?: FormOption[];
    /** Auswahl: mehrere Optionen erlaubt (sonst genau eine). */
    multiple?: boolean;
}
/** Vollständig ausgefüllt (alte Formulare kennen nur Text). */
type Field = Required<Omit<FormField, 'options'>> & {
    options: FormOption[];
};
declare const MAX_FORM_QUESTIONS = 50;
declare const MAX_FORM_OPTIONS = 25;
declare function normalizeField(f: FormField): Field;
/** Freie Schlüssel `frage1`, `frage2` … (Antworten bleiben über Änderungen hinweg zugeordnet). */
declare function freeFieldKey(used: Iterable<string>): string;
type AnswerCheck = {
    ok: true;
    text: string;
    roleIds: string[];
} | {
    ok: false;
    error: string;
};
/**
 * Prüft eine Antwort gegen die Frage. Text: ein String; Auswahl/Rollen: die gewählten Beschriftungen.
 * Liefert den Anzeigetext (Auswahl mit „, “ verbunden) und die Rollen, die bei Annahme vergeben werden.
 */
declare function checkAnswer(field: FormField, value: string | string[] | null | undefined): AnswerCheck;
declare const APPLICATION_VARIABLES: {
    readonly '{applicationName}': "Name der Bewerbung (z. B. Polizeianwärter, Flugstaffel)";
    readonly '{user}': "Wer entschieden hat (Erwähnung)";
    readonly '{applicant}': "Der Bewerber (Erwähnung)";
    readonly '{number}': "Bewerbungsnummer";
    readonly '{reason}': "Grund (falls angegeben)";
    readonly '{questionCount}': "Anzahl der Fragen";
    readonly '{timeLimit}': "Zeitlimit, z. B. 3 Stunden";
};
type ApplicationVars = Partial<Record<keyof typeof APPLICATION_VARIABLES, string>>;
declare const DEFAULT_APPLICATION_MESSAGES: {
    readonly accepted: "🎉 Deine Bewerbung als `{applicationName}` ({number}) wurde von {user} **angenommen**!";
    readonly denied: "Deine Bewerbung als `{applicationName}` ({number}) wurde von {user} leider **abgelehnt**. Du kannst dich später gerne erneut bewerben.";
    readonly confirmation: "Bist du sicher, dass du dich bewerben möchtest?\n\nSobald du startest, schicke ich dir nacheinander **{questionCount} Fragen**. Du hast **{timeLimit}** Zeit, die Bewerbung abzuschließen – sonst musst du neu starten. Abbrechen kannst du jederzeit, indem du **abbrechen** schreibst.";
    readonly completion: "✅ Deine Bewerbung **{number}** ist eingegangen! Das Team prüft sie – die Entscheidung bekommst du hier per Direktnachricht.";
};
/** Ersetzt bekannte Variablen; ein Grund wird angehängt, wenn der Text `{reason}` nicht selbst enthält. */
declare function renderApplicationText(text: string, vars: ApplicationVars, appendReason?: boolean): string;
declare const formatMinutes: (min: number) => string;
/** Rollen-Voraussetzung: „alle“ oder „mindestens eine“ der Rollen. */
declare const rolesMatch: (have: string[], ids: string[], mode: "ALL" | "ANY") => boolean;

/**
 * CAD-Leitstelle + ER:LC: Standardwerte der Konfiguration. Alles hier ist nur der Startzustand –
 * Administratoren ändern Prioritäten, Status, Einheitentypen, Layer, Marker, Karte und Discord-Ziele im Dashboard.
 */
interface CadOption {
    key: string;
    label: string;
    emoji?: string;
    color?: string;
    order?: number;
}
interface CadStatusOption extends CadOption {
    closed?: boolean;
}
interface CadUnitType extends CadOption {
    layer?: string;
}
interface CadLayer {
    key: string;
    label: string;
    builtin?: boolean;
    enabledByDefault?: boolean;
}
interface CadMarkerStyle {
    key: string;
    label: string;
    emoji: string;
    color: string;
}
/** Feste Kartengeometrie der offiziellen ER:LC-Karte (nicht änderbar, siehe ERLC_BUILTIN_MAP). */
interface CadMapConfig {
    width: number;
    height: number;
    /** Pixel des Spiel-Ursprungs (0,0) und Pixel pro Spieleinheit – zum Kalibrieren der Marker. */
    originX: number;
    originY: number;
    scale: number;
}
interface CadRoute {
    id: string;
    guildId: string;
    event: CadEvent;
    channelIds: string[];
    pingRoleIds: string[];
    enabled: boolean;
}
interface CadField {
    key: string;
    label: string;
    type: 'text' | 'number' | 'select';
    options?: string[];
}
interface CadConfig {
    /** Discord-Server der Leitstelle (Heimat der Einsätze). */
    homeGuildId?: string | null;
    incidentNumberPrefix: string;
    incidentTypes: CadOption[];
    priorities: CadOption[];
    incidentStatuses: CadStatusOption[];
    unitStatuses: CadOption[];
    unitTypes: CadUnitType[];
    layers: CadLayer[];
    markers: CadMarkerStyle[];
    map: CadMapConfig;
    routes: CadRoute[];
    /** Zusätzliche Felder für Funk-/Personenzuordnung (Teamübersicht). */
    memberFields: CadField[];
    /** Widgets der Leitstellen-Startseite (Standard für alle; jeder Benutzer kann seine eigene Ansicht anpassen). */
    widgets: string[];
}
declare const CAD_EVENTS: readonly ["incident.created", "incident.status", "incident.assigned", "incident.closed", "incident.feedback", "incident.support", "call.received", "announcement", "radio", "handover", "wanted.hit", "wanted.possible", "wanted.erlc"];
type CadEvent = (typeof CAD_EVENTS)[number];
declare const CAD_EVENT_LABELS: Record<CadEvent, string>;
/**
 * Rückmeldungen einer Einheit aus dem MDT. Sie landen in der Einsatzchronik;
 * `unitStatus` wird nur gesetzt, wenn es diesen Einheitenstatus in den CAD-Einstellungen gibt. Den Einsatz selbst ändern sie nie.
 */
declare const CAD_FEEDBACK: readonly [{
    readonly key: "accepted";
    readonly label: "Auftrag angenommen";
    readonly emoji: "✅";
    readonly unitStatus: "EN_ROUTE";
}, {
    readonly key: "en_route";
    readonly label: "Ausgerückt";
    readonly emoji: "🚓";
    readonly unitStatus: "EN_ROUTE";
}, {
    readonly key: "on_scene";
    readonly label: "Am Einsatzort";
    readonly emoji: "📍";
    readonly unitStatus: "ON_SCENE";
}, {
    readonly key: "support";
    readonly label: "Unterstützung benötigt";
    readonly emoji: "🆘";
}, {
    readonly key: "under_control";
    readonly label: "Einsatz unter Kontrolle";
    readonly emoji: "🛡️";
}, {
    readonly key: "completed";
    readonly label: "Einsatz abgeschlossen (Meldung)";
    readonly emoji: "🏁";
}];
type CadFeedbackKey = (typeof CAD_FEEDBACK)[number]['key'];
declare const CAD_FEEDBACK_KEYS: [CadFeedbackKey, ...CadFeedbackKey[]];
/** Datenarten, die eine Server-Verbindung senden darf, und Aktionen, die der verbundene Server zurück ausführen darf. */
declare const CAD_LINK_SEND_TYPES: readonly ["incidents", "incident_status", "unit_requests", "calls", "announcements", "radio"];
declare const CAD_LINK_ACTIONS: readonly ["status_report", "radio", "view_incidents", "dispatch"];
declare const CAD_LINK_LABELS: Record<string, string>;
/** Welche Datenart ein CAD-Ereignis bei verbundenen Servern ist. Fehlt ein Ereignis (Fahndungstreffer), geht es nie an verbundene Server. */
declare const CAD_EVENT_SEND_TYPE: Partial<Record<CadEvent, (typeof CAD_LINK_SEND_TYPES)[number]>>;
declare const CAD_WIDGETS: readonly ["activeIncidents", "availableUnits", "activeCalls", "erlcStatus", "map", "units", "radio", "persons", "vehicles", "dutyActivity"];
declare const CAD_WIDGET_LABELS: Record<string, string>;
/** Offizielle ER:LC-Kartenbilder sind 5355 × 5355 px, Spielkoordinate (0,0) liegt in der Mitte. */
declare const ERLC_MAP_SIZE = 5355;
/**
 * Offizielle ER:LC-Karte mit Postleitzahlen (Postals) und Straßennamen (api.erlc.gg/maps, „fall_postals“, 5355 × 5355) –
 * fest eingebaut für Einsatzkarte, Leitstelle und Mini-Karten; ein eigenes Kartenbild gibt es nicht mehr.
 */
declare const ERLC_BUILTIN_MAP = "/maps/erlc-map-postals.webp";
declare const DEFAULT_CAD_CONFIG: CadConfig;
/**
 * Postleitzahlen (Postals) der offiziellen ER:LC-Karte → Spielkoordinate der Beschriftung (X, Z), ausgelesen aus
 * `fall_postals.png` (api.erlc.gg/maps, 5355 px, Ursprung Bildmitte, Maßstab 1). „319“ steht zweimal auf der Karte – hier die erste.
 */
declare const ERLC_POSTALS: Record<string, [number, number]>;
/**
 * Position aus einer Ortsangabe mit Postleitzahl: „PLZ 321“, „Postal 321“, „P-321“ oder eine alleinstehende bekannte PLZ („321 Main Street“).
 * Unbekannte Nummern ergeben keine Position (lieber keine als eine geratene).
 */
declare function postalPosition(text: string | null | undefined): {
    postal: string;
    x: number;
    z: number;
} | null;
/** Live-Position eines Spielers mit der PLZ, die ER:LC dazu meldet: [X, Z, PLZ]. */
type PostalSample = [number, number, string];
interface PostalCalibration {
    scale: number;
    originX: number;
    originY: number;
    n: number;
    postals: number;
    match: number;
}
/** Anteil der Spieler-Positionen, deren nächste PLZ-Beschriftung auf der Karte die von ER:LC gemeldete PLZ ist (0–1). */
declare function postalMatchRate(m: Pick<CadMapConfig, 'width' | 'height' | 'originX' | 'originY' | 'scale'>, samples: PostalSample[]): number;
/**
 * Kalibrierung aus Live-Spielerdaten: Spieler-Position ↔ Beschriftung ihrer PLZ (kleinste Quadrate, ein Maßstab für beide Achsen,
 * Ausreißer werden einmal verworfen). Nur mit genug Daten (mind. 20 Positionen in 6 PLZ, über die Karte verteilt) – sonst `null`.
 */
declare function fitPostalCalibration(samples: PostalSample[], width?: number, height?: number): PostalCalibration | null;
/** Spielkoordinate (ER:LC: X nach rechts, Z nach unten, Ursprung Mitte) → Pixel im Kartenbild. */
declare const gameToPixel: (m: CadMapConfig, x: number, z: number) => {
    px: number;
    py: number;
};
/** Liegt eine Spielkoordinate auf der ER:LC-Karte? Laut ER:LC-Doku: Ursprung Kartenmitte, offizielle Karte 5355 × 5355. */
declare const onErlcMap: (x: number | null | undefined, z: number | null | undefined) => boolean;
/** POI, dessen Name zum Ort eines Notrufs passt („Bank“, „Jewelry Store“ …): erst exakt, dann enthalten (mind. 3 Zeichen). */
declare function poiForPlace<T extends {
    name: string;
    x: number | null;
    z: number | null;
}>(place: string | null | undefined, pois: T[]): T | null;
/** Selbstkalibrierung: Notruf-Position (`p*`) ↔ Standort des Anrufers (`c*`, dokumentierte Kartenkoordinaten). */
interface CallCalibrationPair {
    px: number;
    pz: number;
    cx: number;
    cz: number;
}
interface CallCalibration {
    ax: number;
    bx: number;
    az: number;
    bz: number;
    n: number;
}
/**
 * Lineare Umrechnung je Achse (kleinste Quadrate). Nur mit mind. 3 Paaren, genug Abstand zwischen den Punkten
 * und kleiner Abweichung – sonst `null` (lieber keine als eine geratene Umrechnung). Einzelne Ausreißer
 * (z. B. Anrufer, der sich nach dem Anruf bewegt hat) werden verworfen, solange mind. 3 Paare und ⅔ übrig bleiben.
 */
declare function fitCallCalibration(pairs: CallCalibrationPair[]): CallCalibration | null;
declare const applyCallCalibration: (c: CallCalibration, x: number, z: number) => {
    x: number;
    z: number;
};
declare const pixelToGame: (m: CadMapConfig, px: number, py: number) => {
    x: number;
    z: number;
};
declare const ERLC_FEATURES: readonly ["players", "staff", "queue", "vehicles", "emergencyCalls", "modCalls", "joinLogs", "killLogs", "commandLogs", "commands", "webhook"];
type ErlcFeature = (typeof ERLC_FEATURES)[number];
declare const ERLC_FEATURE_LABELS: Record<ErlcFeature, string>;
/** Update-Intervalle, die zu den API-Limits passen (ein Abruf liefert alle Daten auf einmal). */
declare const ERLC_POLL_OPTIONS: readonly [5, 10, 15, 30, 60];
declare const ERLC_STATUSES: readonly ["CONNECTED", "LIMITED", "OFFLINE", "ERROR", "UNKNOWN", "DISABLED"];
type ErlcStatus = (typeof ERLC_STATUSES)[number];
declare const ERLC_STATUS_LABEL: Record<ErlcStatus, string>;
/** Standard: Befehle, die nur mit `cad.erlc_command_critical` + Bestätigung laufen, und Befehle, die nie über das Dashboard laufen. */
declare const ERLC_DEFAULT_CRITICAL: string[];
declare const ERLC_DEFAULT_BLOCKED: string[];
/** „Name:123“ (ER:LC-Spielerangabe) → { name, id }. */
declare function parsePlayer(v: unknown): {
    name: string;
    id: string | null;
};
/**
 * Automatischer ER:LC-Fahndungsabgleich. Die ER:LC-API liefert je Spieler nur „Roblox-Name:Roblox-ID“ (Players, JoinLogs) –
 * weitere eindeutige Kennungen gibt es nicht. Bestätigt ist ein Treffer nur bei exakt gleicher Roblox-ID.
 */
declare const WANTED_MATCH_TYPES: readonly ["ROBLOX_ID", "NAME", "ALIAS", "NAME_ID_MISMATCH", "ERLC_WANTED"];
type WantedMatchType = (typeof WANTED_MATCH_TYPES)[number];
declare const WANTED_MATCH_LABELS: Record<WantedMatchType, string>;
declare const WANTED_HIT_STATUSES: readonly ["NEW", "REVIEW_REQUIRED", "ACKNOWLEDGED", "CONFIRMED", "REJECTED", "ENDED"];
type WantedHitStatus = (typeof WANTED_HIT_STATUSES)[number];
declare const WANTED_HIT_STATUS_LABELS: Record<WantedHitStatus, string>;
interface WantedMatchPlayer {
    name: string;
    id: string | null;
}
interface WantedMatchSubject {
    wantedId: string;
    personId: string;
    robloxUserId: string | null;
    robloxUsername: string;
    aliases: string[];
}
interface WantedMatch {
    wantedId: string;
    personId: string;
    matchType: WantedMatchType;
    identified: boolean;
}
/**
 * Spieler ↔ aktive Personen-Fahndungen. Reihenfolge: 1. exakte Roblox-ID (bestätigt), 2. Roblox-Name, 3. Alias – Namen sind
 * immer nur mögliche Treffer. Gleicher Name bei unterschiedlicher Roblox-ID wird eigens gekennzeichnet (wahrscheinlich andere Person).
 */
declare function matchWantedPlayer(player: WantedMatchPlayer, subjects: WantedMatchSubject[]): WantedMatch[];
interface PresenceRow {
    id: string;
    playerKey: string;
    joinedAt: Date;
    lastSeenAt: Date;
}
/** Uhren von ER:LC und Backend laufen nicht exakt gleich: ein Join-Log-Eintrag zählt erst als neuer Beitritt, wenn er deutlich nach dem Sitzungsbeginn liegt. */
declare const JOIN_LOG_TOLERANCE_MS = 60000;
/** Schlüssel eines Spielers: Roblox-ID, sonst (ohne ID von der API) der Name. */
declare const playerKey: (p: WantedMatchPlayer) => string;
/**
 * Vergleich der aktuellen mit der vorherigen Spielerliste: wer ist neu (Beitritt), wer ist geblieben, wer ist weg.
 * `joins`: Beitritte laut Join-Logs (Schlüssel → letzter Beitritt in ms). Liegt ein Beitritt nach dem letzten Sehen,
 * war der Spieler zwischen zwei Abfragen kurz weg → neue Sitzung (der Beitritt, mit dem die Sitzung begann, zählt nicht).
 */
declare function diffPresence(current: WantedMatchPlayer[], previous: PresenceRow[], joins?: Map<string, number>): {
    joined: WantedMatchPlayer[];
    stayed: {
        player: WantedMatchPlayer;
        row: PresenceRow;
    }[];
    rejoined: {
        player: WantedMatchPlayer;
        row: PresenceRow;
    }[];
    left: PresenceRow[];
};

/**
 * Gefahrenstatus (Kriminalitätslage) – Stufen, Texte, Farben, Buttons und Pings sind im Dashboard einstellbar.
 * Standard wie im alten Bot: „Status 1“ bis „Status 4“.
 */
interface DangerLevelDef {
    key: string;
    name: string;
    title: string;
    text: string;
    emoji: string;
    color: string;
    buttonStyle: 'primary' | 'secondary' | 'success' | 'danger';
    /** Discord-Rollen, die nur beim Wechsel auf diese Stufe zusätzlich gepingt werden */
    pingRoleIds?: string[];
    /** Nur diese Discord-Rollen dürfen auf diese Stufe schalten (leer = alle mit dispatch.manage) */
    allowRoleIds?: string[];
}
interface DangerConfig {
    panelTitle: string;
    panelText: string;
    buttonEmoji: string;
    levels: DangerLevelDef[];
    pingRoleIds: string[];
    /** Kanal für die Meldung bei jeder Statusänderung (leer = Einstellungen → Discord → Gefahrenstatus-Kanal) */
    channelId?: string | null;
}
declare const DEFAULT_DANGER_CONFIG: DangerConfig;
/** Alte Stufen (Grün/Gelb/Rot) → Standard-Stufen, falls die Konfiguration sie nicht mehr kennt. */
declare const LEGACY_DANGER: Record<string, string>;
declare function dangerLevelOf(cfg: DangerConfig, key: string | null | undefined): DangerLevelDef;

/**
 * Studio-Workflows: „Wenn <Ereignis> (und Bedingungen) → Aktionen“.
 * Ereignisse sind Einträge im Audit-Protokoll (`action`), Bedingungen prüfen Felder des neuen Stands (`after`).
 */
interface WorkflowTrigger {
    key: string;
    label: string;
    fields: string[];
}
/** Vorschläge im Editor. Eigene Ereignisse (jede Audit-Aktion, auch mit `*` am Ende) sind erlaubt. */
declare const WORKFLOW_TRIGGERS: WorkflowTrigger[];
declare const WORKFLOW_OPS: readonly ["eq", "neq", "contains", "in", "exists", "not_exists"];
type WorkflowOp = (typeof WORKFLOW_OPS)[number];
declare const WORKFLOW_OP_LABELS: Record<WorkflowOp, string>;
interface WorkflowCondition {
    field: string;
    op: WorkflowOp;
    value?: string;
}
type WorkflowAction = {
    type: 'notify_permission';
    permission: string;
    title: string;
    body?: string;
} | {
    type: 'notify_role';
    roleId: string;
    title: string;
    body?: string;
} | {
    type: 'discord';
    channelIds: string[];
    pingRoleIds?: string[];
    title: string;
    text?: string;
    color?: string;
};
declare const WORKFLOW_ACTION_LABELS: Record<WorkflowAction['type'], string>;
/** Ereignis-Muster: genau oder mit `*` am Ende (z. B. `report.*`). */
declare const triggerMatches: (pattern: string, action: string) => boolean;
/** Feld lesen, auch verschachtelt (`unit.callsign`). */
declare function fieldValue(obj: unknown, path: string): unknown;
declare function conditionMatches(after: unknown, c: WorkflowCondition): boolean;
/** `{{feld}}` / `{{after.feld}}` / `{{action}}` / `{{actor}}` / `{{entityId}}` ersetzen. Werte werden gekürzt; Discord-Erwähnungen entschärft der Bot. */
declare function renderTemplate(tpl: string, ctx: {
    action: string;
    entityType?: string | null;
    entityId?: string | null;
    actor?: string | null;
    after?: unknown;
}): string;

/** Deutsche Anzeigenamen für Status- und Prioritätswerte (Dashboard, Benachrichtigungen, Verlauf). */
declare const STATUS_LABEL: Record<string, string>;
declare const statusLabel: (status: string) => string;
/** Deutsche Anzeigenamen für Prioritäten. */
declare const PRIORITY_LABEL: Record<string, string>;

/** Willkommens- und Abschiedsnachrichten (je Discord-Server einstellbar, Admin → Welcome & Goodbye). */
/** Banner: hochgeladenes Bild (`imageMediaId`, der Bot hängt es an) oder Bild-URL (`image`, https). */
interface WelcomeMessageDef {
    enabled: boolean;
    channelId: string | null;
    title: string;
    message: string;
    color: string;
    showAvatar: boolean;
    pingUser: boolean;
    image: string;
    imageMediaId: string;
}
interface WelcomeConfig {
    welcome: WelcomeMessageDef;
    /** Direktnachricht an neue Mitglieder. */
    dm: {
        enabled: boolean;
        message: string;
    };
    /** Rollen, die neue Mitglieder automatisch bekommen (Bots ausgenommen). */
    autoRoleIds: string[];
    goodbye: WelcomeMessageDef;
}
declare const DEFAULT_WELCOME_CONFIG: WelcomeConfig;
/** Platzhalter für Titel und Texte (Anzeige im Dashboard). */
declare const WELCOME_VARIABLES: {
    readonly '{user}': "Erwähnung des Mitglieds (@Name)";
    readonly '{username}': "Benutzername";
    readonly '{displayName}': "Anzeigename auf dem Server";
    readonly '{server}': "Name des Servers";
    readonly '{memberCount}': "Anzahl Mitglieder (nach Beitritt/Austritt)";
    readonly '{accountAge}': "Alter des Discord-Kontos (z. B. „3 Tage“)";
};
interface WelcomeMember {
    id: string;
    username: string;
    displayName: string;
    server: string;
    memberCount: number;
    createdAt?: Date | string | null;
}
/** Alter des Discord-Kontos lesbar („heute“, „5 Tage“, „2 Jahre“). */
declare function accountAge(created: Date | string | null | undefined, now?: number): string;
/** Platzhalter ersetzen; unbekannte bleiben stehen. */
declare function renderWelcomeText(text: string, m: WelcomeMember, now?: number): string;
/** Farbe „#rrggbb“ → Zahl für Discord-Embeds. */
declare const hexColor: (c: string, fallback?: number) => number;

/** Sprach-Support wie bei GalaxyBot: Warteraum (Sprachkanal) → Support-Fall → Team übernimmt in einem eigenen Sprachkanal. */
interface SupportTime {
    days: number[];
    from: string;
    to: string;
}
interface VoiceSupportRoom {
    id: string;
    guildId: string;
    name: string;
    enabled: boolean;
    /** Sprachkanal, den man betritt, um einen Fall zu eröffnen. */
    waitingChannelId: string;
    /** Textkanal für „Ein neuer Support-Fall“. */
    notifyChannelId: string;
    /** Wird erwähnt und darf Fälle übernehmen. */
    teamRoleId: string;
    /** Zeichen vor dem Namen neuer Support-Kanäle (z. B. „🎧 “). */
    channelPrefix: string;
    /** Thread am Fall für Team-Notizen. */
    notes: boolean;
    /** Vorhandene Sprachkanäle nutzen statt neue anzulegen. */
    ownChannels: boolean;
    ownChannelIds: string[];
    /** Supportzeiten (Europe/Berlin); leer = immer geöffnet. */
    times: SupportTime[];
    rating: boolean;
    /** Wartemusik – Einstellung vorbereitet, spielt noch nicht. */
    music: {
        enabled: boolean;
        openTrack: string;
        closedTrack: string;
    };
    primary: boolean;
}
declare const WEEKDAYS: readonly ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
declare const MUSIC_TRACKS: {
    readonly '': "Track wählen";
    readonly lofi: "Lo-Fi";
    readonly piano: "Klavier";
    readonly elevator: "Fahrstuhlmusik";
    readonly custom: "Eigenes Audio";
};
declare const VOICE_CASE_STATUS: {
    readonly WAITING: "Wartet";
    readonly CLAIMED: "Übernommen";
    readonly DECLINED: "Abgelehnt";
    readonly ABANDONED: "Warteraum verlassen";
    readonly CLOSED: "Geschlossen";
};
declare const newVoiceRoom: (id: string, guildId?: string) => VoiceSupportRoom;
/** Wochentag (0 = Sonntag) und Minute des Tages in einer Zeitzone. */
declare function localTime(d: Date, timeZone?: string): {
    day: number;
    minute: number;
};
/** Ist der Support gerade geöffnet? Ohne Zeiten immer; „bis“ vor „von“ = über Mitternacht. */
declare function isSupportOpen(times: SupportTime[], d?: Date, timeZone?: string): boolean;

/** Roblox-Verifizierung wie bei RoVer: Code ins Roblox-Profil → Bot prüft → Rollen und Nickname. */
/** Gruppen-Bindung: Rang in einer Roblox-Gruppe (von–bis, 1–255) → Discord-Rollen. */
interface VerifyBind {
    id: string;
    groupId: string;
    minRank: number;
    maxRank: number;
    roleIds: string[];
}
interface VerifyPanel {
    channelId: string | null;
    title: string;
    message: string;
    color: string;
    buttonLabel: string;
}
interface VerifyConfig {
    enabled: boolean;
    /** Bekommt jeder Verifizierte. */
    verifiedRoleIds: string[];
    /** Bekommt, wer (noch) nicht verifiziert ist – fällt nach der Verifizierung weg. */
    unverifiedRoleIds: string[];
    /** Nickname-Vorlage; leer = Nickname nicht ändern. */
    nickname: string;
    /** Beim Beitritt: Verifizierte bekommen sofort Rollen + Nickname, alle anderen die „nicht verifiziert“-Rollen. */
    autoOnJoin: boolean;
    logChannelId: string | null;
    panel: VerifyPanel;
    binds: VerifyBind[];
}
declare const DEFAULT_VERIFY_CONFIG: VerifyConfig;
interface VerifyNickVars {
    robloxName: string;
    displayName: string;
    discordName: string;
    robloxId: string;
}
declare const VERIFY_NICK_VARS: Record<string, string>;
/** Nickname aus der Vorlage (Discord erlaubt höchstens 32 Zeichen). Leere Vorlage → null (nicht ändern). */
declare function renderVerifyNickname(tpl: string, v: VerifyNickVars): string | null;
/** Welche Bindungen passen zu den Gruppen-Rängen eines Roblox-Kontos? (Gruppen-ID → Rang) */
declare function matchingBinds(binds: VerifyBind[], ranks: Record<string, number>): VerifyBind[];
/** Rollen und Nickname für ein Mitglied: verifiziert (mit Gruppen-Rängen) oder nicht. */
declare function verifyActions(cfg: VerifyConfig, link: (VerifyNickVars & {
    ranks: Record<string, number>;
}) | null): {
    add: string[];
    remove: string[];
    nickname: string | null;
};

declare const staffSectionSchema: z.ZodObject<{
    roleId: z.ZodString;
    /** eigene Überschrift statt der Rollen-Erwähnung (leer = @Rolle) */
    label: z.ZodDefault<z.ZodString>;
    /** Trennlinie nach diesem Abschnitt */
    divider: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    label: string;
    roleId: string;
    divider: boolean;
}, {
    roleId: string;
    label?: string | undefined;
    divider?: boolean | undefined;
}>;
declare const staffListSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    guildId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    title: z.ZodDefault<z.ZodString>;
    intro: z.ZodDefault<z.ZodString>;
    color: z.ZodDefault<z.ZodString>;
    sections: z.ZodDefault<z.ZodArray<z.ZodObject<{
        roleId: z.ZodString;
        /** eigene Überschrift statt der Rollen-Erwähnung (leer = @Rolle) */
        label: z.ZodDefault<z.ZodString>;
        /** Trennlinie nach diesem Abschnitt */
        divider: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        roleId: string;
        divider: boolean;
    }, {
        roleId: string;
        label?: string | undefined;
        divider?: boolean | undefined;
    }>, "many">>;
    /** Text, wenn niemand die Rolle hat */
    emptyText: z.ZodDefault<z.ZodString>;
    dividerText: z.ZodDefault<z.ZodString>;
    /** Mitglieder als Erwähnung (@Name, wie im Screenshot) oder als Anzeigename */
    mention: z.ZodDefault<z.ZodBoolean>;
    /** wer mehrere Rollen der Liste hat, steht nur unter der obersten */
    onlyHighest: z.ZodDefault<z.ZodBoolean>;
    bullet: z.ZodDefault<z.ZodString>;
    footer: z.ZodDefault<z.ZodString>;
    timestamp: z.ZodDefault<z.ZodBoolean>;
    /** automatisch aktualisieren, sobald sich Rollen ändern */
    autoUpdate: z.ZodDefault<z.ZodBoolean>;
    image: z.ZodDefault<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>;
}, "strip", z.ZodTypeAny, {
    mention: boolean;
    title: string;
    id: string;
    name: string;
    guildId: string | null;
    channelId: string | null;
    intro: string;
    color: string;
    sections: {
        label: string;
        roleId: string;
        divider: boolean;
    }[];
    emptyText: string;
    dividerText: string;
    onlyHighest: boolean;
    bullet: string;
    footer: string;
    timestamp: boolean;
    autoUpdate: boolean;
    image: string;
}, {
    id: string;
    name: string;
    mention?: boolean | undefined;
    title?: string | undefined;
    guildId?: string | null | undefined;
    channelId?: string | null | undefined;
    intro?: string | undefined;
    color?: string | undefined;
    sections?: {
        roleId: string;
        label?: string | undefined;
        divider?: boolean | undefined;
    }[] | undefined;
    emptyText?: string | undefined;
    dividerText?: string | undefined;
    onlyHighest?: boolean | undefined;
    bullet?: string | undefined;
    footer?: string | undefined;
    timestamp?: boolean | undefined;
    autoUpdate?: boolean | undefined;
    image?: string | undefined;
}>;
type StaffList = z.infer<typeof staffListSchema>;
interface StaffMember {
    id: string;
    name: string;
    roleIds: string[];
}
/** Staff-Liste als Discord-Nachricht (wird vom Bot und von der Vorschau im Dashboard gleich gerechnet). */
declare function renderStaffList(l: StaffList, members: StaffMember[], roleName?: (id: string) => string, now?: Date): MessageSpec;
declare const panelFieldSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    placeholder: z.ZodDefault<z.ZodString>;
    long: z.ZodDefault<z.ZodBoolean>;
    required: z.ZodDefault<z.ZodBoolean>;
    maxLength: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    label: string;
    required: boolean;
    maxLength: number;
    long: boolean;
    id: string;
    placeholder: string;
}, {
    label: string;
    id: string;
    required?: boolean | undefined;
    maxLength?: number | undefined;
    long?: boolean | undefined;
    placeholder?: string | undefined;
}>;
declare const formPanelSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    guildId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    active: z.ZodDefault<z.ZodBoolean>;
    /** Panel-Nachricht mit Button */
    channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    panelTitle: z.ZodDefault<z.ZodString>;
    panelText: z.ZodDefault<z.ZodString>;
    panelColor: z.ZodDefault<z.ZodString>;
    panelImage: z.ZodDefault<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>;
    buttonLabel: z.ZodDefault<z.ZodString>;
    buttonEmoji: z.ZodDefault<z.ZodString>;
    buttonStyle: z.ZodDefault<z.ZodEnum<["primary", "secondary", "success", "danger"]>>;
    /** Formular */
    modalTitle: z.ZodDefault<z.ZodString>;
    fields: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        placeholder: z.ZodDefault<z.ZodString>;
        long: z.ZodDefault<z.ZodBoolean>;
        required: z.ZodDefault<z.ZodBoolean>;
        maxLength: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        required: boolean;
        maxLength: number;
        long: boolean;
        id: string;
        placeholder: string;
    }, {
        label: string;
        id: string;
        required?: boolean | undefined;
        maxLength?: number | undefined;
        long?: boolean | undefined;
        placeholder?: string | undefined;
    }>, "many">>;
    /** Ergebnis-Nachricht */
    targetChannelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    template: z.ZodDefault<z.ZodString>;
    /** als Embed statt Text */
    asEmbed: z.ZodDefault<z.ZodBoolean>;
    embedTitle: z.ZodDefault<z.ZodString>;
    embedColor: z.ZodDefault<z.ZodString>;
    /** Nachricht mit Namen und Profilbild der Person posten (Webhook – der Bot braucht „Webhooks verwalten“) */
    asUser: z.ZodDefault<z.ZodBoolean>;
    reactions: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    pingRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    /** jede Person nur einmal (erneutes Absenden ersetzt die alte Nachricht) */
    onePerUser: z.ZodDefault<z.ZodBoolean>;
    confirmText: z.ZodDefault<z.ZodString>;
    /** Rollen, die man nach dem Absenden bekommt */
    grantRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    guildId: string | null;
    channelId: string | null;
    active: boolean;
    panelTitle: string;
    panelText: string;
    panelColor: string;
    panelImage: string;
    buttonLabel: string;
    buttonEmoji: string;
    buttonStyle: "danger" | "secondary" | "success" | "primary";
    modalTitle: string;
    fields: {
        label: string;
        required: boolean;
        maxLength: number;
        long: boolean;
        id: string;
        placeholder: string;
    }[];
    targetChannelId: string | null;
    template: string;
    asEmbed: boolean;
    embedTitle: string;
    embedColor: string;
    asUser: boolean;
    reactions: string[];
    pingRoleIds: string[];
    onePerUser: boolean;
    confirmText: string;
    grantRoleIds: string[];
}, {
    id: string;
    name: string;
    guildId?: string | null | undefined;
    channelId?: string | null | undefined;
    active?: boolean | undefined;
    panelTitle?: string | undefined;
    panelText?: string | undefined;
    panelColor?: string | undefined;
    panelImage?: string | undefined;
    buttonLabel?: string | undefined;
    buttonEmoji?: string | undefined;
    buttonStyle?: "danger" | "secondary" | "success" | "primary" | undefined;
    modalTitle?: string | undefined;
    fields?: {
        label: string;
        id: string;
        required?: boolean | undefined;
        maxLength?: number | undefined;
        long?: boolean | undefined;
        placeholder?: string | undefined;
    }[] | undefined;
    targetChannelId?: string | null | undefined;
    template?: string | undefined;
    asEmbed?: boolean | undefined;
    embedTitle?: string | undefined;
    embedColor?: string | undefined;
    asUser?: boolean | undefined;
    reactions?: string[] | undefined;
    pingRoleIds?: string[] | undefined;
    onePerUser?: boolean | undefined;
    confirmText?: string | undefined;
    grantRoleIds?: string[] | undefined;
}>;
type FormPanel = z.infer<typeof formPanelSchema>;
declare const FORM_PANEL_VARIABLES: readonly ["{user}", "{user.name}", "{datum}", "{zeit}"];
/** Platzhalter füllen: Formularfelder ({kürzel}) und {user}, {user.name}, {datum}, {zeit}. */
declare function renderPanelTemplate(tpl: string, values: Record<string, string>, user: {
    id: string;
    name: string;
}, now?: Date): string;
declare function formPanelMessage(p: FormPanel): MessageSpec;
declare function formPanelResult(p: FormPanel, values: Record<string, string>, user: {
    id: string;
    name: string;
    avatar?: string;
}, now?: Date): MessageSpec;
declare const infoOptionSchema: z.ZodObject<{
    id: z.ZodString;
    /** im Auswahlmenü */
    label: z.ZodString;
    description: z.ZodDefault<z.ZodString>;
    emoji: z.ZodDefault<z.ZodString>;
    /** Antwort (nur für die Person sichtbar) */
    title: z.ZodDefault<z.ZodString>;
    text: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>;
    color: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    label: string;
    text: string;
    title: string;
    id: string;
    color: string;
    image: string;
    emoji: string;
    description: string;
}, {
    label: string;
    id: string;
    text?: string | undefined;
    title?: string | undefined;
    color?: string | undefined;
    image?: string | undefined;
    emoji?: string | undefined;
    description?: string | undefined;
}>;
declare const infoPanelSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    guildId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    title: z.ZodDefault<z.ZodString>;
    text: z.ZodDefault<z.ZodString>;
    color: z.ZodDefault<z.ZodString>;
    image: z.ZodDefault<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>;
    footer: z.ZodDefault<z.ZodString>;
    placeholder: z.ZodDefault<z.ZodString>;
    options: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        /** im Auswahlmenü */
        label: z.ZodString;
        description: z.ZodDefault<z.ZodString>;
        emoji: z.ZodDefault<z.ZodString>;
        /** Antwort (nur für die Person sichtbar) */
        title: z.ZodDefault<z.ZodString>;
        text: z.ZodDefault<z.ZodString>;
        image: z.ZodDefault<z.ZodUnion<[z.ZodString, z.ZodLiteral<"">]>>;
        color: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        text: string;
        title: string;
        id: string;
        color: string;
        image: string;
        emoji: string;
        description: string;
    }, {
        label: string;
        id: string;
        text?: string | undefined;
        title?: string | undefined;
        color?: string | undefined;
        image?: string | undefined;
        emoji?: string | undefined;
        description?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    options: {
        label: string;
        text: string;
        title: string;
        id: string;
        color: string;
        image: string;
        emoji: string;
        description: string;
    }[];
    text: string;
    title: string;
    id: string;
    name: string;
    guildId: string | null;
    channelId: string | null;
    color: string;
    footer: string;
    image: string;
    placeholder: string;
}, {
    id: string;
    name: string;
    options?: {
        label: string;
        id: string;
        text?: string | undefined;
        title?: string | undefined;
        color?: string | undefined;
        image?: string | undefined;
        emoji?: string | undefined;
        description?: string | undefined;
    }[] | undefined;
    text?: string | undefined;
    title?: string | undefined;
    guildId?: string | null | undefined;
    channelId?: string | null | undefined;
    color?: string | undefined;
    footer?: string | undefined;
    image?: string | undefined;
    placeholder?: string | undefined;
}>;
type InfoPanel = z.infer<typeof infoPanelSchema>;
type InfoOption = z.infer<typeof infoOptionSchema>;
declare function infoPanelMessage(p: InfoPanel): MessageSpec;
/** Antwort auf eine Auswahl (nur für die Person sichtbar). */
declare function infoOptionEmbed(o: InfoOption): EmbedSpec;

declare const REPORT_FIELD_TYPES: readonly ["short", "long", "number", "select"];
declare const reportFieldSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    type: z.ZodDefault<z.ZodEnum<["short", "long", "number", "select"]>>;
    placeholder: z.ZodDefault<z.ZodString>;
    required: z.ZodDefault<z.ZodBoolean>;
    /** nur bei Auswahl */
    options: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    maxLength: z.ZodDefault<z.ZodNumber>;
    /** in Discord nebeneinander anzeigen */
    inline: z.ZodDefault<z.ZodBoolean>;
    /** Trennlinie vor diesem Feld (nur Listen-Darstellung) */
    separator: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    options: string[];
    label: string;
    required: boolean;
    maxLength: number;
    type: "number" | "select" | "long" | "short";
    id: string;
    placeholder: string;
    inline: boolean;
    separator: boolean;
}, {
    label: string;
    id: string;
    options?: string[] | undefined;
    required?: boolean | undefined;
    maxLength?: number | undefined;
    type?: "number" | "select" | "long" | "short" | undefined;
    placeholder?: string | undefined;
    inline?: boolean | undefined;
    separator?: boolean | undefined;
}>;
declare const reportTemplateSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    emoji: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodString>;
    period: z.ZodDefault<z.ZodEnum<["DAILY", "WEEKLY", "FREE"]>>;
    active: z.ZodDefault<z.ZodBoolean>;
    guildId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** Kanal, in den jeder Bericht gepostet wird (leer = nur Dashboard) */
    channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    color: z.ZodDefault<z.ZodString>;
    fields: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        type: z.ZodDefault<z.ZodEnum<["short", "long", "number", "select"]>>;
        placeholder: z.ZodDefault<z.ZodString>;
        required: z.ZodDefault<z.ZodBoolean>;
        /** nur bei Auswahl */
        options: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        maxLength: z.ZodDefault<z.ZodNumber>;
        /** in Discord nebeneinander anzeigen */
        inline: z.ZodDefault<z.ZodBoolean>;
        /** Trennlinie vor diesem Feld (nur Listen-Darstellung) */
        separator: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        options: string[];
        label: string;
        required: boolean;
        maxLength: number;
        type: "number" | "select" | "long" | "short";
        id: string;
        placeholder: string;
        inline: boolean;
        separator: boolean;
    }, {
        label: string;
        id: string;
        options?: string[] | undefined;
        required?: boolean | undefined;
        maxLength?: number | undefined;
        type?: "number" | "select" | "long" | "short" | undefined;
        placeholder?: string | undefined;
        inline?: boolean | undefined;
        separator?: boolean | undefined;
    }>, "many">;
    /** pro Person und Zeitraum nur ein Bericht (erneutes Ausfüllen bearbeitet den vorhandenen) */
    onePerPeriod: z.ZodDefault<z.ZodBoolean>;
    /** Verfasser darf nach dem Einreichen noch bearbeiten */
    authorCanEdit: z.ZodDefault<z.ZodBoolean>;
    /** Rollen, die beim neuen Bericht erwähnt werden */
    pingRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    /** Darstellung in Discord: FIELDS = Embed-Felder, LIST = „➣ **Feld:** Wert“-Liste mit Trennlinien */
    layout: z.ZodDefault<z.ZodEnum<["FIELDS", "LIST"]>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    guildId: string | null;
    channelId: string | null;
    color: string;
    active: boolean;
    fields: {
        options: string[];
        label: string;
        required: boolean;
        maxLength: number;
        type: "number" | "select" | "long" | "short";
        id: string;
        placeholder: string;
        inline: boolean;
        separator: boolean;
    }[];
    pingRoleIds: string[];
    emoji: string;
    description: string;
    period: "DAILY" | "WEEKLY" | "FREE";
    onePerPeriod: boolean;
    authorCanEdit: boolean;
    layout: "FIELDS" | "LIST";
}, {
    id: string;
    name: string;
    fields: {
        label: string;
        id: string;
        options?: string[] | undefined;
        required?: boolean | undefined;
        maxLength?: number | undefined;
        type?: "number" | "select" | "long" | "short" | undefined;
        placeholder?: string | undefined;
        inline?: boolean | undefined;
        separator?: boolean | undefined;
    }[];
    guildId?: string | null | undefined;
    channelId?: string | null | undefined;
    color?: string | undefined;
    active?: boolean | undefined;
    pingRoleIds?: string[] | undefined;
    emoji?: string | undefined;
    description?: string | undefined;
    period?: "DAILY" | "WEEKLY" | "FREE" | undefined;
    onePerPeriod?: boolean | undefined;
    authorCanEdit?: boolean | undefined;
    layout?: "FIELDS" | "LIST" | undefined;
}>;
type ReportTemplate = z.infer<typeof reportTemplateSchema>;
type ReportField = z.infer<typeof reportFieldSchema>;
declare const PERIOD_LABEL: Record<ReportTemplate['period'], string>;
/**
 * Beginn des Zeitraums als UTC-Mitternacht des Kalendertags in Europe/Berlin (Woche ab Montag).
 * Früher galt der UTC-Kalendertag – ein Bericht montags um 00:30 deutscher Zeit landete so in der Vorwoche
 * (und überschrieb dort bei „ein Bericht je Zeitraum“ den vorhandenen). Das Speicherformat bleibt gleich.
 */
declare function periodStart(period: ReportTemplate['period'], d?: Date, timeZone?: string): Date;
/** ISO-Kalenderwoche */
declare function isoWeek(d: Date): number;
declare function periodLabel(period: ReportTemplate['period'], start: Date | string): string;
/** Felder, die automatisch mit der Dienstzeit gefüllt werden (Kürzel oder Beschriftung). */
declare const isDutyTimeField: (f: Pick<ReportField, "id" | "label" | "type">) => boolean;
/** Felder des Polizei-Tages-/Wochenberichts (Listen-Darstellung mit Trennlinien). */
declare function policeReportFields(): ReportField[];
/** Felder, die automatisch mit dem verknüpften Roblox-Namen gefüllt werden. */
declare const isRobloxField: (f: Pick<ReportField, "id" | "label" | "type">) => boolean;
/** Ende des Zeitraums (exklusiv). */
declare function periodEnd(period: ReportTemplate['period'], start: Date): Date;
interface DutySpan {
    status: string;
    startedAt: Date | string;
    endedAt: Date | string | null;
}
/**
 * Dienstzeit im Zeitraum aus den Dienst-Sitzungen: zusammenhängende Sitzungen bilden eine Schicht, Pausen zählen nicht mit.
 * Tag: „18:02–21:15 (3 h 13 min)“, mehrere Schichten mit Komma. Woche: „12 h 30 min in 4 Schichten“. Ohne Dienst: null.
 */
declare function dutyTimeText(period: ReportTemplate['period'], sessions: DutySpan[], from: Date, to: Date, timeZone?: string, now?: Date): string | null;
/** Werte prüfen/zuschneiden; liefert Fehlertext oder die bereinigten Werte. */
declare function cleanReportValues(t: ReportTemplate, input: Record<string, unknown>): {
    values: Record<string, string>;
} | {
    error: string;
};
interface ReportView {
    number: string;
    period: ReportTemplate['period'];
    periodStart: string | Date;
    values: Record<string, string>;
    authorName: string;
    authorDiscordId?: string | null;
    status: string;
    updatedAt: string | Date;
    edited: boolean;
    reviewerName?: string | null;
    reviewNote?: string | null;
}
declare const REPORT_STATUS_LABEL: Record<string, string>;
/** Bericht als Discord-Nachricht (mit „Bearbeiten“-Button). */
declare function reportMessage(t: ReportTemplate, r: ReportView, id: string): MessageSpec;

/**
 * Dienstwoche für den automatischen Wochen-Reset: Montag 00:00 bis zum folgenden Montag 00:00 in einer Zeitzone
 * (Standard Europe/Berlin, Sommer-/Winterzeit automatisch – eine Woche hat dann 167 bzw. 169 Stunden).
 */
declare const WEEK_TIMEZONE = "Europe/Berlin";
/** Zeitpunkt von lokal 00:00 am Tag (y, m, d) in `timeZone`. Tagesüberlauf (d = 32 …) ist erlaubt. */
declare function localMidnight(y: number, m: number, d: number, timeZone?: string): Date;
/** Beginn der Woche (Montag 00:00 lokal), in der `at` liegt. */
declare function weekStartOf(at: Date, timeZone?: string): Date;
/** Beginn der folgenden Woche (nächster Montag 00:00 lokal) – zugleich das Ende der Woche ab `weekStart`. */
declare function nextWeekStart(weekStart: Date, timeZone?: string): Date;
/** ISO-Kalenderwoche des lokalen Montags. */
declare function weekIso(weekStart: Date, timeZone?: string): {
    year: number;
    week: number;
};
/** Schlüssel einer Woche: lokales Datum des Montags, z. B. „2026-10-05“. */
declare function weekKey(weekStart: Date, timeZone?: string): string;
/** „KW 41/2026 · 05.10.–11.10.2026“ */
declare function weekLabel(weekStart: Date, timeZone?: string): string;
interface WeekSpan {
    userId: string;
    status: string;
    startedAt: Date;
    endedAt: Date | null;
}
/** Statuswerte, die in der Wochenrangliste als Dienstzeit zählen (Pause zählt nicht). */
declare const WEEK_COUNTED_STATUSES: readonly ["ON_DUTY", "TRAINING", "ADMINISTRATIVE"];
/**
 * Dienstzeit je Benutzer in [from, to): Sitzungen werden an den Wochengrenzen abgeschnitten (eine über Mitternacht
 * laufende Schicht zählt anteilig in beide Wochen). `minutes` = gezählte Dienstzeit ohne Pause.
 */
declare function weekTotals(sessions: WeekSpan[], from: Date, to: Date, now?: Date): {
    minutes: number;
    breakMinutes: number;
    byStatus: {
        [k: string]: number;
    };
    userId: string;
    sessions: number;
}[];

/**
 * Modul-Katalog für den Multi-Server-Betrieb: jedes Modul kann je Discord-Server an- oder ausgeschaltet werden.
 * Die Zuordnung Recht → Modul läuft über das Präfix des Rechts (`cad.view` → Modul `cad`). Systemmodule sind immer an.
 * Abhängigkeiten nur dort, wo es fachlich wirklich eine gibt (MDT funktioniert ohne CAD).
 * `off`: auf allen Servern ausgeschaltet und ausgeblendet (Code und Daten bleiben erhalten); zum Einschalten `off` entfernen.
 */
interface ModuleDef {
    key: string;
    name: string;
    description: string;
    system?: boolean;
    off?: boolean;
    dependsOn?: string[];
    permissionPrefixes: string[];
}
declare const MODULES: readonly [{
    readonly key: "core";
    readonly name: "Grundsystem";
    readonly description: "Dashboard, Benutzer, Rollen & Rechte, Einstellungen, Audit, Server";
    readonly system: true;
    readonly permissionPrefixes: ["dashboard", "settings", "users", "roles", "audit", "studio", "analytics", "servers", "modules", "notifications", "backup", "help", "situation", "integrations"];
}, {
    readonly key: "cad";
    readonly name: "CAD-Leitstelle";
    readonly description: "Einsätze, Einheiten, Notrufe, Karte, Funk, Polizeifahrzeuge";
    readonly permissionPrefixes: ["cad", "fleet"];
}, {
    readonly key: "mdt";
    readonly name: "MDT";
    readonly description: "Personen, Fahrzeuge, Haftbefehle, Bußgelder";
    readonly permissionPrefixes: ["persons", "vehicles", "wanted", "tickets"];
}, {
    readonly key: "dispatch";
    readonly name: "Dispatch";
    readonly description: "Einsatzverwaltung und Einheiten-Board";
    readonly permissionPrefixes: ["dispatch", "incidents"];
}, {
    readonly key: "reports";
    readonly name: "Berichte";
    readonly description: "Einsatzberichte, Tages-/Wochenberichte, Vorgänge, Qualitätsprüfung";
    readonly permissionPrefixes: ["reports", "dutyreports", "cases", "quality"];
}, {
    readonly key: "shift_logs";
    readonly name: "Shift Logs";
    readonly description: "Dienststatus, Schichten, Dienstzeiten, Wochenranglisten";
    readonly permissionPrefixes: ["team"];
}, {
    readonly key: "investigations";
    readonly name: "Beschwerden";
    readonly description: "Beschwerden";
    readonly permissionPrefixes: ["complaints"];
}, {
    readonly key: "personnel";
    readonly name: "Personal";
    readonly description: "Personalakte, Beförderungen, Ausbildung, Abmeldungen, Dienstnummern";
    readonly permissionPrefixes: ["personnel", "promotion", "transfer", "training", "exam", "warning", "awards", "dienstnummer", "leave", "qualification", "career", "forecast"];
}, {
    readonly key: "org";
    readonly name: "Organigramm";
    readonly description: "Organisationsstruktur: Führung, Abteilungen, Dienstgruppen, Zuständigkeiten";
    readonly permissionPrefixes: ["org"];
}, {
    readonly key: "applications";
    readonly name: "Bewerbungen";
    readonly description: "Bewerbungen, Qualifikationen, Academy, Team-Chance";
    readonly permissionPrefixes: ["applications", "qualifications", "academy", "teamchance"];
}, {
    readonly key: "support";
    readonly name: "Support-Tickets";
    readonly description: "Ticket-System für Discord";
    readonly permissionPrefixes: ["ticket"];
}, {
    readonly key: "sek";
    readonly name: "SEK";
    readonly description: "Spezialeinsatzkommando";
    readonly permissionPrefixes: ["sek"];
}, {
    readonly key: "message_builder";
    readonly name: "Embed Builder";
    readonly description: "Discord-Nachrichten und Embeds bauen (JSON-Editor, Vorlagen), über den Bot oder Webhooks senden, gesendete Nachrichten bearbeiten, Versandhistorie";
    readonly permissionPrefixes: ["messagebuilder"];
}, {
    readonly key: "planning";
    readonly name: "Dienstplanung";
    readonly description: "Schichtplanung, Kalender und Besprechungen";
    readonly permissionPrefixes: ["shiftplan", "calendar", "meetings"];
}, {
    readonly key: "announcements";
    readonly name: "Ankündigungen";
    readonly description: "Ankündigungen über den Bot veröffentlichen, planen und zurückziehen (ohne Lesebestätigung)";
    readonly permissionPrefixes: ["announce"];
}, {
    readonly key: "documents";
    readonly name: "Dokumente";
    readonly description: "Dokumentenverwaltung mit Versionen und Zugriffsgruppen";
    readonly permissionPrefixes: ["documents"];
}, {
    readonly key: "communication";
    readonly name: "Kommunikation";
    readonly description: "Nachrichten, Funk-Codes, Funk-Whitelist";
    readonly permissionPrefixes: ["communication", "radio", "radiowhitelist"];
}];
type ModuleKey = (typeof MODULES)[number]['key'];
declare const MODULE_KEYS: readonly string[];
declare const moduleDef: (key: string) => ModuleDef | undefined;
/** Global ausgeschaltete Module (`off`) – gelten auf jedem Server als abgeschaltet. */
declare const OFF_MODULES: readonly string[];
/** Modul eines Rechts (`*`/unbekannt → core). */
declare function moduleOfPermission(permission: string): string;
/** Abhängigkeitsprüfung: Fehlermeldung oder null. `enabled` = Zielzustand aller Module des Servers. */
declare function moduleDependencyError(key: string, enabled: boolean, state: Record<string, boolean>): string | null;
/**
 * Discord-Slash-Befehl → Modul. Der Bot registriert je Server nur Befehle aktivierter Module (Komfort). Maßgeblich bleibt
 * die Prüfung im Backend bei JEDER Ausführung – ein sichtbarer Befehl umgeht nie die Rechte- und Modulprüfung.
 * Nicht aufgeführte Befehle gehören zum Grundsystem.
 */
declare const BOT_COMMAND_MODULES: Record<string, string>;
/** Befehle, die auf einem Server mit diesen abgeschalteten Modulen registriert werden. */
declare const commandsForServer: <T extends {
    name: string;
}>(all: T[], disabledModules: readonly string[]) => T[];

/**
 * Premium-Abo je Discord-Server.
 *
 * - Der Bot-Owner legt fest, WELCHE Module Premium brauchen (`PremiumConfig.modules`) und ob die Sperre überhaupt gilt
 *   (`enabled`). Standard: aus – bestehende Server verlieren durch das Update nichts.
 * - Premium bekommt ein Server vom Owner direkt (Laufzeit in Tagen oder dauerhaft) oder durch Einlösen eines Codes.
 * - Ohne aktives Premium gelten Premium-Module auf diesem Server als abgeschaltet (Dashboard, API, Discord-Befehle) –
 *   die Daten bleiben erhalten und sind nach dem Verlängern sofort wieder da.
 */
interface PremiumConfig {
    /** Sperre aktiv? Aus = alle Module frei, Premium ist nur ein Abzeichen. */
    enabled: boolean;
    /** Module, die nur mit Premium nutzbar sind (keine Systemmodule). */
    modules: string[];
    /** Hinweis für Server ohne Premium, z. B. „Premium bekommst du bei …“ (optional). */
    info: string | null;
    /** Link zum Erwerb/Anfragen (https, optional). */
    link: string | null;
    /** Tage vor Ablauf, ab denen das Dashboard des Servers auf das baldige Ende hinweist (0 = nie). */
    remindDays: number;
    /** Extras, die nur Server mit Premium bekommen (siehe `PREMIUM_EXTRAS`). */
    extras: PremiumExtraKey[];
    /** Grenzen für Server OHNE Premium (Extra `limits`). */
    freeLimits: PremiumFreeLimits;
}
/**
 * Premium-Extras: Funktionen, die es nur mit Premium gibt (zusätzlich zu ganzen Premium-Modulen).
 * Wie die Module gelten sie nur, wenn die Sperre aktiv ist.
 */
declare const PREMIUM_EXTRAS: readonly [{
    readonly key: "ai_review";
    readonly name: "KI-Bewerbungsprüfung";
    readonly description: "Automatische und manuelle KI-Einschätzung von Bewerbungen (Gemini, Groq …)";
}, {
    readonly key: "limits";
    readonly name: "Höhere Grenzen";
    readonly description: "Mehr Ticket-Panels, Ticket-Arten und Embed-Builder-Vorlagen als ohne Premium";
}, {
    readonly key: "branding";
    readonly name: "Eigenes Branding";
    readonly description: "Eigener Anzeigename, Logo, Banner und Farben in Bot-Nachrichten (/setup → Branding)";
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
type PremiumExtraKey = (typeof PREMIUM_EXTRAS)[number]['key'];
declare const PREMIUM_EXTRA_KEYS: readonly PremiumExtraKey[];
declare const premiumExtraName: (k: string) => string;
interface PremiumFreeLimits {
    ticketPanels: number;
    ticketCategories: number;
    mbTemplates: number;
}
declare const PREMIUM_LIMIT_LABEL: Record<keyof PremiumFreeLimits, string>;
declare const DEFAULT_FREE_LIMITS: PremiumFreeLimits;
/** Hinweis unter Bot-Antworten auf Servern ohne Premium (Extra `no_footer`). */
declare const PREMIUM_FOOTER = "Gratis-Version \u00B7 mit Premium ohne diesen Hinweis \u00B7 /premium";
declare const DEFAULT_PREMIUM_CONFIG: PremiumConfig;
declare const PREMIUM_INFO_MAX = 500;
/** Höchstlaufzeit einer Vergabe/eines Codes. */
declare const PREMIUM_MAX_DAYS = 3650;
/** Höchstens so viele Codes auf einmal erzeugen. */
declare const PREMIUM_MAX_CODES_PER_BATCH = 50;
/** Module, die der Owner als Premium markieren kann (alle außer System- und global ausgeschalteten Modulen). */
declare const PREMIUM_ELIGIBLE_MODULES: readonly string[];
/** Konfiguration aus der Datenbank lesen – Unbekanntes wird verworfen, Fehlendes mit Standardwerten ergänzt. */
declare function parsePremiumConfig(raw: unknown): PremiumConfig;
/** Premium-Stand eines Servers (`null` = nie Premium gehabt). `expiresAt: null` = dauerhaft. */
interface PremiumGrant {
    expiresAt: Date | string | null;
}
declare function isPremiumActive(grant: PremiumGrant | null | undefined, now?: Date): boolean;
/** Module, die auf einem Server wegen fehlendem Premium gesperrt sind. */
declare function premiumLockedModules(config: PremiumConfig, grant: PremiumGrant | null | undefined, now?: Date): string[];
/** Extras, die einem Server ohne aktives Premium fehlen. */
declare function premiumBlockedExtras(config: PremiumConfig, grant: PremiumGrant | null | undefined, now?: Date): PremiumExtraKey[];
/**
 * Neues Ablaufdatum nach Vergabe/Einlösen. Läuft Premium noch, wird ab dem bisherigen Ende verlängert, sonst ab jetzt.
 * `days: null` = dauerhaft. Ist der Server bereits dauerhaft Premium, gibt es nichts zu verlängern (Fehlertext).
 */
declare function extendPremium(current: PremiumGrant | null | undefined, days: number | null, now?: Date): {
    expiresAt: Date | null;
} | {
    error: string;
};
/** Verbleibende ganze Tage (aufgerundet); `null` = dauerhaft, 0 = abgelaufen. */
declare function premiumDaysLeft(grant: PremiumGrant | null | undefined, now?: Date): number | null;
/** Neuer Code `PREM-XXXX-XXXX-XXXX` (≈ 59 Bit Zufall). `random` liefert gleichverteilte Bytes (crypto). */
declare function generatePremiumCode(random: (n: number) => Uint8Array): string;
/** Eingabe vereinheitlichen: Groß, ohne Leerzeichen, Bindestriche ergänzt. Ungültig → null. */
declare function normalizePremiumCode(raw: string): string | null;
/** Anzeige eines gespeicherten Codes (nur die letzten 4 Zeichen sind bekannt). */
declare const maskPremiumCode: (last4: string) => string;
/** Text für eine Laufzeit. */
declare const premiumDurationText: (days: number | null) => string;

declare const hrStatusSchema: z.ZodObject<{
    key: z.ZodString;
    label: z.ZodString;
    emoji: z.ZodDefault<z.ZodString>;
    color: z.ZodDefault<z.ZodString>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    key: string;
    label: string;
    color: string;
    active: boolean;
    emoji: string;
}, {
    key: string;
    label: string;
    color?: string | undefined;
    active?: boolean | undefined;
    emoji?: string | undefined;
}>;
declare const departmentSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    color: z.ZodDefault<z.ZodString>;
    discordRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    dashboardRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    description: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    color: string;
    description: string;
    discordRoleIds: string[];
    dashboardRoleIds: string[];
}, {
    id: string;
    name: string;
    color?: string | undefined;
    description?: string | undefined;
    discordRoleIds?: string[] | undefined;
    dashboardRoleIds?: string[] | undefined;
}>;
declare const severitySchema: z.ZodObject<{
    key: z.ZodString;
    label: z.ZodString;
    emoji: z.ZodDefault<z.ZodString>;
    color: z.ZodDefault<z.ZodString>;
    defaultDays: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    key: string;
    label: string;
    color: string;
    emoji: string;
    defaultDays: number;
}, {
    key: string;
    label: string;
    color?: string | undefined;
    emoji?: string | undefined;
    defaultDays?: number | undefined;
}>;
declare const awardDefSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    icon: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodString>;
    color: z.ZodDefault<z.ZodString>;
    requirements: z.ZodDefault<z.ZodString>;
    public: z.ZodDefault<z.ZodBoolean>;
    discordRoleId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    id: string;
    name: string;
    color: string;
    active: boolean;
    description: string;
    icon: string;
    requirements: string;
    public: boolean;
    discordRoleId: string | null;
}, {
    id: string;
    name: string;
    color?: string | undefined;
    active?: boolean | undefined;
    description?: string | undefined;
    icon?: string | undefined;
    requirements?: string | undefined;
    public?: boolean | undefined;
    discordRoleId?: string | null | undefined;
}>;
declare const absenceTypeSchema: z.ZodObject<{
    key: z.ZodString;
    label: z.ZodString;
    emoji: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    key: string;
    label: string;
    emoji: string;
}, {
    key: string;
    label: string;
    emoji?: string | undefined;
}>;
/** Bereiche der Personalakte: sichtbar ja/nein und ob sie geschützt sind (nur mit personnel.view_sensitive). */
declare const PROFILE_SECTIONS: readonly ["overview", "rank", "promotions", "trainings", "exams", "awards", "warnings", "absences", "transfers", "servicenumbers", "notes", "history"];
type ProfileSection = (typeof PROFILE_SECTIONS)[number];
declare const PROFILE_SECTION_LABEL: Record<ProfileSection, string>;
declare const PROFILE_FIELDS: readonly ["discordName", "discordId", "avatar", "robloxName", "robloxId", "rank", "department", "joinDate", "status", "serviceNumber", "callsign"];
declare const PROFILE_FIELD_LABEL: Record<(typeof PROFILE_FIELDS)[number], string>;
/** Benachrichtigung je Ereignis: Dashboard, Discord-Kanal, Direktnachricht; welche Dashboard-Rollen sie bekommen. */
declare const notifyRuleSchema: z.ZodObject<{
    dashboard: z.ZodDefault<z.ZodBoolean>;
    channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    dm: z.ZodDefault<z.ZodBoolean>;
    roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    dashboard: boolean;
    dm: boolean;
    roleIds: string[];
    channelId: string | null;
}, {
    dashboard?: boolean | undefined;
    dm?: boolean | undefined;
    roleIds?: string[] | undefined;
    channelId?: string | null | undefined;
}>;
declare const HR_EVENTS: readonly ["promotion.requested", "promotion.approved", "promotion.rejected", "promotion.executed", "transfer.requested", "transfer.approved", "transfer.rejected", "warning.created", "award.granted", "training.passed", "exam.passed", "exam.submitted"];
type HrEvent = (typeof HR_EVENTS)[number];
declare const HR_EVENT_LABEL: Record<HrEvent, string>;
declare const stageSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodString;
    roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    roleIds: string[];
    id: string;
    name: string;
}, {
    id: string;
    name: string;
    roleIds?: string[] | undefined;
}>;
declare const REQUEST_STATUSES: readonly ["OPEN", "IN_REVIEW", "NEEDS_INFO", "APPROVED", "REJECTED", "DEFERRED", "EXECUTED", "CANCELLED"];
type RequestStatus = (typeof REQUEST_STATUSES)[number];
declare const requestStatusDefSchema: z.ZodObject<{
    label: z.ZodString;
    emoji: z.ZodString;
}, "strip", z.ZodTypeAny, {
    label: string;
    emoji: string;
}, {
    label: string;
    emoji: string;
}>;
declare const WARNING_TEMPLATE = "Wer: {mitglied}\nGrund: {grund}\nVerwarnungen: {anzahl}/{grenze}";
declare const hrConfigSchema: z.ZodObject<{
    statuses: z.ZodDefault<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
        emoji: z.ZodDefault<z.ZodString>;
        color: z.ZodDefault<z.ZodString>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
        color: string;
        active: boolean;
        emoji: string;
    }, {
        key: string;
        label: string;
        color?: string | undefined;
        active?: boolean | undefined;
        emoji?: string | undefined;
    }>, "many">>;
    departments: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        color: z.ZodDefault<z.ZodString>;
        discordRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        dashboardRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        description: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        name: string;
        color: string;
        description: string;
        discordRoleIds: string[];
        dashboardRoleIds: string[];
    }, {
        id: string;
        name: string;
        color?: string | undefined;
        description?: string | undefined;
        discordRoleIds?: string[] | undefined;
        dashboardRoleIds?: string[] | undefined;
    }>, "many">>;
    absenceTypes: z.ZodDefault<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
        emoji: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
        emoji: string;
    }, {
        key: string;
        label: string;
        emoji?: string | undefined;
    }>, "many">>;
    warningSeverities: z.ZodDefault<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
        emoji: z.ZodDefault<z.ZodString>;
        color: z.ZodDefault<z.ZodString>;
        defaultDays: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
        color: string;
        emoji: string;
        defaultDays: number;
    }, {
        key: string;
        label: string;
        color?: string | undefined;
        emoji?: string | undefined;
        defaultDays?: number | undefined;
    }>, "many">>;
    /** Später ergänzte Standardwerte, die schon einmal in gespeicherte Einstellungen übernommen wurden (Löschen bleibt dann gelöscht). */
    addedDefaults: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    warningCategories: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    awards: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        icon: z.ZodDefault<z.ZodString>;
        description: z.ZodDefault<z.ZodString>;
        color: z.ZodDefault<z.ZodString>;
        requirements: z.ZodDefault<z.ZodString>;
        public: z.ZodDefault<z.ZodBoolean>;
        discordRoleId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        active: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        name: string;
        color: string;
        active: boolean;
        description: string;
        icon: string;
        requirements: string;
        public: boolean;
        discordRoleId: string | null;
    }, {
        id: string;
        name: string;
        color?: string | undefined;
        active?: boolean | undefined;
        description?: string | undefined;
        icon?: string | undefined;
        requirements?: string | undefined;
        public?: boolean | undefined;
        discordRoleId?: string | null | undefined;
    }>, "many">>;
    /** Bereiche der Personalakte */
    sections: z.ZodDefault<z.ZodRecord<z.ZodEnum<["overview", "rank", "promotions", "trainings", "exams", "awards", "warnings", "absences", "transfers", "servicenumbers", "notes", "history"]>, z.ZodObject<{
        visible: z.ZodBoolean;
        sensitive: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        visible: boolean;
        sensitive: boolean;
    }, {
        visible: boolean;
        sensitive: boolean;
    }>>>;
    /** Felder der Übersicht/Akte */
    fields: z.ZodDefault<z.ZodRecord<z.ZodEnum<["discordName", "discordId", "avatar", "robloxName", "robloxId", "rank", "department", "joinDate", "status", "serviceNumber", "callsign"]>, z.ZodObject<{
        visible: z.ZodBoolean;
        sensitive: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        visible: boolean;
        sensitive: boolean;
    }, {
        visible: boolean;
        sensitive: boolean;
    }>>>;
    /** Abwesenheiten im Teamprofil anzeigen */
    showAbsenceInTeam: z.ZodDefault<z.ZodBoolean>;
    promotion: z.ZodDefault<z.ZodObject<{
        stages: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            roleIds: string[];
            id: string;
            name: string;
        }, {
            id: string;
            name: string;
            roleIds?: string[] | undefined;
        }>, "many">>;
        approvalsRequired: z.ZodDefault<z.ZodNumber>;
        requireReason: z.ZodDefault<z.ZodBoolean>;
        /** Antrag nur, wenn alle Voraussetzungen erfüllt sind */
        requireRequirements: z.ZodDefault<z.ZodBoolean>;
        /** nach letzter Genehmigung automatisch durchführen */
        autoExecute: z.ZodDefault<z.ZodBoolean>;
        discordRoles: z.ZodDefault<z.ZodBoolean>;
        dashboardRoles: z.ZodDefault<z.ZodBoolean>;
        announceChannelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        announceTemplate: z.ZodDefault<z.ZodString>;
        announceColor: z.ZodDefault<z.ZodString>;
        /** eigene Namen/Emojis für die Status */
        statusLabels: z.ZodDefault<z.ZodRecord<z.ZodEnum<["OPEN", "IN_REVIEW", "NEEDS_INFO", "APPROVED", "REJECTED", "DEFERRED", "EXECUTED", "CANCELLED"]>, z.ZodObject<{
            label: z.ZodString;
            emoji: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            label: string;
            emoji: string;
        }, {
            label: string;
            emoji: string;
        }>>>;
    }, "strip", z.ZodTypeAny, {
        stages: {
            roleIds: string[];
            id: string;
            name: string;
        }[];
        approvalsRequired: number;
        requireReason: boolean;
        requireRequirements: boolean;
        autoExecute: boolean;
        discordRoles: boolean;
        dashboardRoles: boolean;
        announceChannelId: string | null;
        announceTemplate: string;
        announceColor: string;
        statusLabels: Partial<Record<"CANCELLED" | "APPROVED" | "REJECTED" | "OPEN" | "IN_REVIEW" | "NEEDS_INFO" | "DEFERRED" | "EXECUTED", {
            label: string;
            emoji: string;
        }>>;
    }, {
        stages?: {
            id: string;
            name: string;
            roleIds?: string[] | undefined;
        }[] | undefined;
        approvalsRequired?: number | undefined;
        requireReason?: boolean | undefined;
        requireRequirements?: boolean | undefined;
        autoExecute?: boolean | undefined;
        discordRoles?: boolean | undefined;
        dashboardRoles?: boolean | undefined;
        announceChannelId?: string | null | undefined;
        announceTemplate?: string | undefined;
        announceColor?: string | undefined;
        statusLabels?: Partial<Record<"CANCELLED" | "APPROVED" | "REJECTED" | "OPEN" | "IN_REVIEW" | "NEEDS_INFO" | "DEFERRED" | "EXECUTED", {
            label: string;
            emoji: string;
        }>> | undefined;
    }>>;
    transfer: z.ZodDefault<z.ZodObject<{
        approvalsRequired: z.ZodDefault<z.ZodNumber>;
        stages: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodString;
            roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        }, "strip", z.ZodTypeAny, {
            roleIds: string[];
            id: string;
            name: string;
        }, {
            id: string;
            name: string;
            roleIds?: string[] | undefined;
        }>, "many">>;
        discordRoles: z.ZodDefault<z.ZodBoolean>;
        dashboardRoles: z.ZodDefault<z.ZodBoolean>;
        autoExecute: z.ZodDefault<z.ZodBoolean>;
        announceChannelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        stages: {
            roleIds: string[];
            id: string;
            name: string;
        }[];
        approvalsRequired: number;
        autoExecute: boolean;
        discordRoles: boolean;
        dashboardRoles: boolean;
        announceChannelId: string | null;
    }, {
        stages?: {
            id: string;
            name: string;
            roleIds?: string[] | undefined;
        }[] | undefined;
        approvalsRequired?: number | undefined;
        autoExecute?: boolean | undefined;
        discordRoles?: boolean | undefined;
        dashboardRoles?: boolean | undefined;
        announceChannelId?: string | null | undefined;
    }>>;
    notifications: z.ZodDefault<z.ZodRecord<z.ZodEnum<["promotion.requested", "promotion.approved", "promotion.rejected", "promotion.executed", "transfer.requested", "transfer.approved", "transfer.rejected", "warning.created", "award.granted", "training.passed", "exam.passed", "exam.submitted"]>, z.ZodObject<{
        dashboard: z.ZodDefault<z.ZodBoolean>;
        channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        dm: z.ZodDefault<z.ZodBoolean>;
        roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        dashboard: boolean;
        dm: boolean;
        roleIds: string[];
        channelId: string | null;
    }, {
        dashboard?: boolean | undefined;
        dm?: boolean | undefined;
        roleIds?: string[] | undefined;
        channelId?: string | null | undefined;
    }>>>;
    /** Verwarnungen: Meldung in Discord mit Zähler und Folgen beim Erreichen der Grenze */
    warnings: z.ZodDefault<z.ZodObject<{
        /** Grenze aktiver Verwarnungen (z. B. 3 → „1/3“) */
        limit: z.ZodDefault<z.ZodNumber>;
        /** Kanal für jede neue Verwarnung (leer = nur Dashboard) */
        channelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        template: z.ZodDefault<z.ZodString>;
        /** Darstellung in Discord: einfacher Text („Wer: … / Grund: … / Verwarnungen: 1/3“) oder als Kasten (Embed) */
        style: z.ZodDefault<z.ZodEnum<["text", "embed"]>>;
        /** Person per DM informieren */
        dm: z.ZodDefault<z.ZodBoolean>;
        atLimit: z.ZodDefault<z.ZodObject<{
            /** Dashboard-Rollen, die benachrichtigt werden (z. B. Leitung) */
            notifyRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            /** Discord-Rollen, die in der Meldung erwähnt werden */
            pingDiscordRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            /** Discord-Rollen, die entzogen werden */
            removeDiscordRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
            /** Status der Personalakte setzen (z. B. SUSPENDED) – leer = nicht ändern */
            status: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        }, "strip", z.ZodTypeAny, {
            status: string | null;
            notifyRoleIds: string[];
            pingDiscordRoleIds: string[];
            removeDiscordRoleIds: string[];
        }, {
            status?: string | null | undefined;
            notifyRoleIds?: string[] | undefined;
            pingDiscordRoleIds?: string[] | undefined;
            removeDiscordRoleIds?: string[] | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        dm: boolean;
        channelId: string | null;
        template: string;
        limit: number;
        style: "text" | "embed";
        atLimit: {
            status: string | null;
            notifyRoleIds: string[];
            pingDiscordRoleIds: string[];
            removeDiscordRoleIds: string[];
        };
    }, {
        dm?: boolean | undefined;
        channelId?: string | null | undefined;
        template?: string | undefined;
        limit?: number | undefined;
        style?: "text" | "embed" | undefined;
        atLimit?: {
            status?: string | null | undefined;
            notifyRoleIds?: string[] | undefined;
            pingDiscordRoleIds?: string[] | undefined;
            removeDiscordRoleIds?: string[] | undefined;
        } | undefined;
    }>>;
    /** Zertifikate */
    certificate: z.ZodDefault<z.ZodObject<{
        organisation: z.ZodDefault<z.ZodString>;
        logo: z.ZodDefault<z.ZodString>;
        signature: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        organisation: string;
        logo: string;
        signature: string;
    }, {
        organisation?: string | undefined;
        logo?: string | undefined;
        signature?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    departments: {
        id: string;
        name: string;
        color: string;
        description: string;
        discordRoleIds: string[];
        dashboardRoleIds: string[];
    }[];
    promotion: {
        stages: {
            roleIds: string[];
            id: string;
            name: string;
        }[];
        approvalsRequired: number;
        requireReason: boolean;
        requireRequirements: boolean;
        autoExecute: boolean;
        discordRoles: boolean;
        dashboardRoles: boolean;
        announceChannelId: string | null;
        announceTemplate: string;
        announceColor: string;
        statusLabels: Partial<Record<"CANCELLED" | "APPROVED" | "REJECTED" | "OPEN" | "IN_REVIEW" | "NEEDS_INFO" | "DEFERRED" | "EXECUTED", {
            label: string;
            emoji: string;
        }>>;
    };
    transfer: {
        stages: {
            roleIds: string[];
            id: string;
            name: string;
        }[];
        approvalsRequired: number;
        autoExecute: boolean;
        discordRoles: boolean;
        dashboardRoles: boolean;
        announceChannelId: string | null;
    };
    awards: {
        id: string;
        name: string;
        color: string;
        active: boolean;
        description: string;
        icon: string;
        requirements: string;
        public: boolean;
        discordRoleId: string | null;
    }[];
    notifications: Partial<Record<"promotion.requested" | "promotion.approved" | "promotion.rejected" | "promotion.executed" | "transfer.requested" | "transfer.approved" | "transfer.rejected" | "warning.created" | "award.granted" | "training.passed" | "exam.passed" | "exam.submitted", {
        dashboard: boolean;
        dm: boolean;
        roleIds: string[];
        channelId: string | null;
    }>>;
    sections: Partial<Record<"history" | "awards" | "rank" | "overview" | "promotions" | "trainings" | "exams" | "warnings" | "absences" | "transfers" | "servicenumbers" | "notes", {
        visible: boolean;
        sensitive: boolean;
    }>>;
    fields: Partial<Record<"status" | "rank" | "callsign" | "discordName" | "discordId" | "avatar" | "robloxName" | "robloxId" | "department" | "joinDate" | "serviceNumber", {
        visible: boolean;
        sensitive: boolean;
    }>>;
    warnings: {
        dm: boolean;
        channelId: string | null;
        template: string;
        limit: number;
        style: "text" | "embed";
        atLimit: {
            status: string | null;
            notifyRoleIds: string[];
            pingDiscordRoleIds: string[];
            removeDiscordRoleIds: string[];
        };
    };
    statuses: {
        key: string;
        label: string;
        color: string;
        active: boolean;
        emoji: string;
    }[];
    absenceTypes: {
        key: string;
        label: string;
        emoji: string;
    }[];
    warningSeverities: {
        key: string;
        label: string;
        color: string;
        emoji: string;
        defaultDays: number;
    }[];
    addedDefaults: string[];
    warningCategories: string[];
    showAbsenceInTeam: boolean;
    certificate: {
        organisation: string;
        logo: string;
        signature: string;
    };
}, {
    departments?: {
        id: string;
        name: string;
        color?: string | undefined;
        description?: string | undefined;
        discordRoleIds?: string[] | undefined;
        dashboardRoleIds?: string[] | undefined;
    }[] | undefined;
    promotion?: {
        stages?: {
            id: string;
            name: string;
            roleIds?: string[] | undefined;
        }[] | undefined;
        approvalsRequired?: number | undefined;
        requireReason?: boolean | undefined;
        requireRequirements?: boolean | undefined;
        autoExecute?: boolean | undefined;
        discordRoles?: boolean | undefined;
        dashboardRoles?: boolean | undefined;
        announceChannelId?: string | null | undefined;
        announceTemplate?: string | undefined;
        announceColor?: string | undefined;
        statusLabels?: Partial<Record<"CANCELLED" | "APPROVED" | "REJECTED" | "OPEN" | "IN_REVIEW" | "NEEDS_INFO" | "DEFERRED" | "EXECUTED", {
            label: string;
            emoji: string;
        }>> | undefined;
    } | undefined;
    transfer?: {
        stages?: {
            id: string;
            name: string;
            roleIds?: string[] | undefined;
        }[] | undefined;
        approvalsRequired?: number | undefined;
        autoExecute?: boolean | undefined;
        discordRoles?: boolean | undefined;
        dashboardRoles?: boolean | undefined;
        announceChannelId?: string | null | undefined;
    } | undefined;
    awards?: {
        id: string;
        name: string;
        color?: string | undefined;
        active?: boolean | undefined;
        description?: string | undefined;
        icon?: string | undefined;
        requirements?: string | undefined;
        public?: boolean | undefined;
        discordRoleId?: string | null | undefined;
    }[] | undefined;
    notifications?: Partial<Record<"promotion.requested" | "promotion.approved" | "promotion.rejected" | "promotion.executed" | "transfer.requested" | "transfer.approved" | "transfer.rejected" | "warning.created" | "award.granted" | "training.passed" | "exam.passed" | "exam.submitted", {
        dashboard?: boolean | undefined;
        dm?: boolean | undefined;
        roleIds?: string[] | undefined;
        channelId?: string | null | undefined;
    }>> | undefined;
    sections?: Partial<Record<"history" | "awards" | "rank" | "overview" | "promotions" | "trainings" | "exams" | "warnings" | "absences" | "transfers" | "servicenumbers" | "notes", {
        visible: boolean;
        sensitive: boolean;
    }>> | undefined;
    fields?: Partial<Record<"status" | "rank" | "callsign" | "discordName" | "discordId" | "avatar" | "robloxName" | "robloxId" | "department" | "joinDate" | "serviceNumber", {
        visible: boolean;
        sensitive: boolean;
    }>> | undefined;
    warnings?: {
        dm?: boolean | undefined;
        channelId?: string | null | undefined;
        template?: string | undefined;
        limit?: number | undefined;
        style?: "text" | "embed" | undefined;
        atLimit?: {
            status?: string | null | undefined;
            notifyRoleIds?: string[] | undefined;
            pingDiscordRoleIds?: string[] | undefined;
            removeDiscordRoleIds?: string[] | undefined;
        } | undefined;
    } | undefined;
    statuses?: {
        key: string;
        label: string;
        color?: string | undefined;
        active?: boolean | undefined;
        emoji?: string | undefined;
    }[] | undefined;
    absenceTypes?: {
        key: string;
        label: string;
        emoji?: string | undefined;
    }[] | undefined;
    warningSeverities?: {
        key: string;
        label: string;
        color?: string | undefined;
        emoji?: string | undefined;
        defaultDays?: number | undefined;
    }[] | undefined;
    addedDefaults?: string[] | undefined;
    warningCategories?: string[] | undefined;
    showAbsenceInTeam?: boolean | undefined;
    certificate?: {
        organisation?: string | undefined;
        logo?: string | undefined;
        signature?: string | undefined;
    } | undefined;
}>;
type HrConfig = z.infer<typeof hrConfigSchema>;
declare const DEFAULT_HR_CONFIG: HrConfig;
/** Gespeicherte (evtl. ältere) Einstellungen mit den Standardwerten auffüllen. */
declare function withHrDefaults(v: unknown): HrConfig;
declare const REQUEST_STATUS_DEFAULT: Record<RequestStatus, {
    label: string;
    emoji: string;
}>;
declare const REQUIREMENT_TYPES: readonly ["MIN_DAYS_IN_RANK", "MIN_DUTY_HOURS", "MIN_INCIDENTS", "TRAINING", "EXAM", "DISCORD_ROLE", "RECOMMENDATION", "CUSTOM"];
type RequirementType = (typeof REQUIREMENT_TYPES)[number];
declare const REQUIREMENT_LABEL: Record<RequirementType, string>;
declare const requirementSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["MIN_DAYS_IN_RANK", "MIN_DUTY_HOURS", "MIN_INCIDENTS", "TRAINING", "EXAM", "DISCORD_ROLE", "RECOMMENDATION", "CUSTOM"]>;
    label: z.ZodDefault<z.ZodString>;
    value: z.ZodDefault<z.ZodNumber>;
    ref: z.ZodDefault<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    label: string;
    type: "TRAINING" | "MIN_DAYS_IN_RANK" | "MIN_DUTY_HOURS" | "MIN_INCIDENTS" | "EXAM" | "DISCORD_ROLE" | "RECOMMENDATION" | "CUSTOM";
    value: number;
    id: string;
    ref: string | null;
}, {
    type: "TRAINING" | "MIN_DAYS_IN_RANK" | "MIN_DUTY_HOURS" | "MIN_INCIDENTS" | "EXAM" | "DISCORD_ROLE" | "RECOMMENDATION" | "CUSTOM";
    id: string;
    label?: string | undefined;
    value?: number | undefined;
    ref?: string | null | undefined;
}>;
type Requirement = z.infer<typeof requirementSchema>;
declare const rankSchema: z.ZodObject<{
    id: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    description: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    icon: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    color: z.ZodDefault<z.ZodString>;
    discordRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    dashboardRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    nextRankIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    approverRankIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    requirements: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["MIN_DAYS_IN_RANK", "MIN_DUTY_HOURS", "MIN_INCIDENTS", "TRAINING", "EXAM", "DISCORD_ROLE", "RECOMMENDATION", "CUSTOM"]>;
        label: z.ZodDefault<z.ZodString>;
        value: z.ZodDefault<z.ZodNumber>;
        ref: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        type: "TRAINING" | "MIN_DAYS_IN_RANK" | "MIN_DUTY_HOURS" | "MIN_INCIDENTS" | "EXAM" | "DISCORD_ROLE" | "RECOMMENDATION" | "CUSTOM";
        value: number;
        id: string;
        ref: string | null;
    }, {
        type: "TRAINING" | "MIN_DAYS_IN_RANK" | "MIN_DUTY_HOURS" | "MIN_INCIDENTS" | "EXAM" | "DISCORD_ROLE" | "RECOMMENDATION" | "CUSTOM";
        id: string;
        label?: string | undefined;
        value?: number | undefined;
        ref?: string | null | undefined;
    }>, "many">>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    color: string;
    active: boolean;
    description: string | null;
    discordRoleIds: string[];
    dashboardRoleIds: string[];
    icon: string | null;
    requirements: {
        label: string;
        type: "TRAINING" | "MIN_DAYS_IN_RANK" | "MIN_DUTY_HOURS" | "MIN_INCIDENTS" | "EXAM" | "DISCORD_ROLE" | "RECOMMENDATION" | "CUSTOM";
        value: number;
        id: string;
        ref: string | null;
    }[];
    nextRankIds: string[];
    approverRankIds: string[];
    id?: string | undefined;
}, {
    name: string;
    id?: string | undefined;
    color?: string | undefined;
    active?: boolean | undefined;
    description?: string | null | undefined;
    discordRoleIds?: string[] | undefined;
    dashboardRoleIds?: string[] | undefined;
    icon?: string | null | undefined;
    requirements?: {
        type: "TRAINING" | "MIN_DAYS_IN_RANK" | "MIN_DUTY_HOURS" | "MIN_INCIDENTS" | "EXAM" | "DISCORD_ROLE" | "RECOMMENDATION" | "CUSTOM";
        id: string;
        label?: string | undefined;
        value?: number | undefined;
        ref?: string | null | undefined;
    }[] | undefined;
    nextRankIds?: string[] | undefined;
    approverRankIds?: string[] | undefined;
}>;
type RankInput = z.infer<typeof rankSchema>;
interface RequirementResult {
    id: string;
    type: RequirementType;
    label: string;
    met: boolean;
    current: string;
    needed: string;
    manual: boolean;
}
/** Ergebnis der automatischen Prüfung für den nächsten Rang. */
interface PromotionCheck {
    rankId: string;
    rankName: string;
    results: RequirementResult[];
    met: number;
    total: number;
    eligible: boolean;
}
declare const DN_STATUSES: readonly ["ACTIVE", "RESERVED", "FREE", "BLOCKED", "FORMER"];
type DnStatus = (typeof DN_STATUSES)[number];
declare const DN_STATUS_LABEL: Record<DnStatus, {
    label: string;
    emoji: string;
}>;
declare const rangeSchema: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    name: z.ZodString;
    prefix: z.ZodDefault<z.ZodString>;
    suffix: z.ZodDefault<z.ZodString>;
    start: z.ZodNumber;
    end: z.ZodNumber;
    padLength: z.ZodDefault<z.ZodNumber>;
    order: z.ZodDefault<z.ZodEnum<["LOWEST_FREE", "SEQUENTIAL"]>>;
    autoAssign: z.ZodDefault<z.ZodBoolean>;
    manual: z.ZodDefault<z.ZodBoolean>;
    reuse: z.ZodDefault<z.ZodBoolean>;
    releaseAs: z.ZodDefault<z.ZodEnum<["FREE", "FORMER", "BLOCKED"]>>;
    department: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    active: boolean;
    department: string | null;
    prefix: string;
    suffix: string;
    start: number;
    end: number;
    padLength: number;
    order: "LOWEST_FREE" | "SEQUENTIAL";
    autoAssign: boolean;
    manual: boolean;
    reuse: boolean;
    releaseAs: "FREE" | "BLOCKED" | "FORMER";
}, {
    name: string;
    start: number;
    end: number;
    active?: boolean | undefined;
    department?: string | null | undefined;
    prefix?: string | undefined;
    suffix?: string | undefined;
    padLength?: number | undefined;
    order?: "LOWEST_FREE" | "SEQUENTIAL" | undefined;
    autoAssign?: boolean | undefined;
    manual?: boolean | undefined;
    reuse?: boolean | undefined;
    releaseAs?: "FREE" | "BLOCKED" | "FORMER" | undefined;
}>, {
    name: string;
    active: boolean;
    department: string | null;
    prefix: string;
    suffix: string;
    start: number;
    end: number;
    padLength: number;
    order: "LOWEST_FREE" | "SEQUENTIAL";
    autoAssign: boolean;
    manual: boolean;
    reuse: boolean;
    releaseAs: "FREE" | "BLOCKED" | "FORMER";
}, {
    name: string;
    start: number;
    end: number;
    active?: boolean | undefined;
    department?: string | null | undefined;
    prefix?: string | undefined;
    suffix?: string | undefined;
    padLength?: number | undefined;
    order?: "LOWEST_FREE" | "SEQUENTIAL" | undefined;
    autoAssign?: boolean | undefined;
    manual?: boolean | undefined;
    reuse?: boolean | undefined;
    releaseAs?: "FREE" | "BLOCKED" | "FORMER" | undefined;
}>, {
    name: string;
    active: boolean;
    department: string | null;
    prefix: string;
    suffix: string;
    start: number;
    end: number;
    padLength: number;
    order: "LOWEST_FREE" | "SEQUENTIAL";
    autoAssign: boolean;
    manual: boolean;
    reuse: boolean;
    releaseAs: "FREE" | "BLOCKED" | "FORMER";
}, {
    name: string;
    start: number;
    end: number;
    active?: boolean | undefined;
    department?: string | null | undefined;
    prefix?: string | undefined;
    suffix?: string | undefined;
    padLength?: number | undefined;
    order?: "LOWEST_FREE" | "SEQUENTIAL" | undefined;
    autoAssign?: boolean | undefined;
    manual?: boolean | undefined;
    reuse?: boolean | undefined;
    releaseAs?: "FREE" | "BLOCKED" | "FORMER" | undefined;
}>;
type RangeInput = z.infer<typeof rangeSchema>;
declare const formatServiceNumber: (r: {
    prefix: string;
    suffix: string;
    padLength: number;
}, value: number) => string;
declare const hireMappingSchema: z.ZodObject<{
    /** 'police' = Polizei-Bewerbung, sonst Name der Einheit (Qualifikation) */
    kind: z.ZodString;
    /** Nummernkreis (leer = keine automatische Dienstnummer) */
    rangeId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    department: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    rankId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** Personalakte anlegen */
    createProfile: z.ZodDefault<z.ZodBoolean>;
    /** zusätzliche Discord-Rollen */
    roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    roleIds: string[];
    kind: string;
    department: string | null;
    rangeId: string | null;
    rankId: string | null;
    createProfile: boolean;
}, {
    kind: string;
    roleIds?: string[] | undefined;
    department?: string | null | undefined;
    rangeId?: string | null | undefined;
    rankId?: string | null | undefined;
    createProfile?: boolean | undefined;
}>;
declare const dnSettingsSchema: z.ZodObject<{
    /** ACCEPT: direkt bei Annahme · COMPLETE: wenn die Person im Discord verknüpft/erreichbar ist (Einstellung abgeschlossen) · MANUAL: Bestätigung durch berechtigte Person */
    timing: z.ZodDefault<z.ZodEnum<["ACCEPT", "COMPLETE", "MANUAL"]>>;
    mappings: z.ZodDefault<z.ZodArray<z.ZodObject<{
        /** 'police' = Polizei-Bewerbung, sonst Name der Einheit (Qualifikation) */
        kind: z.ZodString;
        /** Nummernkreis (leer = keine automatische Dienstnummer) */
        rangeId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        department: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        rankId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        /** Personalakte anlegen */
        createProfile: z.ZodDefault<z.ZodBoolean>;
        /** zusätzliche Discord-Rollen */
        roleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    }, "strip", z.ZodTypeAny, {
        roleIds: string[];
        kind: string;
        department: string | null;
        rangeId: string | null;
        rankId: string | null;
        createProfile: boolean;
    }, {
        kind: string;
        roleIds?: string[] | undefined;
        department?: string | null | undefined;
        rangeId?: string | null | undefined;
        rankId?: string | null | undefined;
        createProfile?: boolean | undefined;
    }>, "many">>;
    nickname: z.ZodDefault<z.ZodObject<{
        enabled: z.ZodDefault<z.ZodBoolean>;
        format: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        enabled: boolean;
        format: string;
    }, {
        enabled?: boolean | undefined;
        format?: string | undefined;
    }>>;
    dm: z.ZodDefault<z.ZodObject<{
        enabled: z.ZodDefault<z.ZodBoolean>;
        title: z.ZodDefault<z.ZodString>;
        template: z.ZodDefault<z.ZodString>;
        color: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        color: string;
        template: string;
        enabled: boolean;
    }, {
        title?: string | undefined;
        color?: string | undefined;
        template?: string | undefined;
        enabled?: boolean | undefined;
    }>>;
    rankRoles: z.ZodDefault<z.ZodBoolean>;
    departmentRoles: z.ZodDefault<z.ZodBoolean>;
    /** Wechsel der Nummer braucht eine zweite Person (Genehmiger) */
    changeNeedsApprover: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    dm: {
        title: string;
        color: string;
        template: string;
        enabled: boolean;
    };
    timing: "MANUAL" | "ACCEPT" | "COMPLETE";
    mappings: {
        roleIds: string[];
        kind: string;
        department: string | null;
        rangeId: string | null;
        rankId: string | null;
        createProfile: boolean;
    }[];
    nickname: {
        enabled: boolean;
        format: string;
    };
    rankRoles: boolean;
    departmentRoles: boolean;
    changeNeedsApprover: boolean;
}, {
    dm?: {
        title?: string | undefined;
        color?: string | undefined;
        template?: string | undefined;
        enabled?: boolean | undefined;
    } | undefined;
    timing?: "MANUAL" | "ACCEPT" | "COMPLETE" | undefined;
    mappings?: {
        kind: string;
        roleIds?: string[] | undefined;
        department?: string | null | undefined;
        rangeId?: string | null | undefined;
        rankId?: string | null | undefined;
        createProfile?: boolean | undefined;
    }[] | undefined;
    nickname?: {
        enabled?: boolean | undefined;
        format?: string | undefined;
    } | undefined;
    rankRoles?: boolean | undefined;
    departmentRoles?: boolean | undefined;
    changeNeedsApprover?: boolean | undefined;
}>;
type DnSettings = z.infer<typeof dnSettingsSchema>;
/** Platzhalter für die Verwarnungs-Meldung. */
declare const WARNING_VARIABLES: readonly ["{mitglied}", "{name}", "{grund}", "{schweregrad}", "{kategorie}", "{anzahl}", "{grenze}", "{durch}", "{datum}", "{ablauf}"];
declare const DN_VARIABLES: readonly ["{user}", "{name}", "{dienstnummer}", "{rang}", "{abteilung}", "{bewerbung}", "{datum}"];
/** Platzhalter füllen (DM, Nickname, Ankündigungen). Unbekannte Platzhalter bleiben stehen. */
declare function fillTemplate(tpl: string, vars: Record<string, string | null | undefined>): string;

declare const EXAM_QUESTION_TYPES: readonly ["SINGLE", "MULTI", "YESNO", "TEXT", "NUMBER", "ORDER", "MATCH", "GAP", "CASE"];
type ExamQuestionType = (typeof EXAM_QUESTION_TYPES)[number];
declare const EXAM_QUESTION_TYPE_LABEL: Record<ExamQuestionType, string>;
declare const EXAM_QUESTION_TYPE_HINT: Record<ExamQuestionType, string>;
declare const EXAM_DIFFICULTIES: readonly ["EASY", "MEDIUM", "HARD"];
type ExamDifficulty = (typeof EXAM_DIFFICULTIES)[number];
declare const EXAM_DIFFICULTY_LABEL: Record<ExamDifficulty, string>;
/** Fallbeispiel-Arten. Verkehrsunfall und Leitstellenübung wurden bewusst entfernt und dürfen nicht wieder eingeführt werden. */
declare const EXAM_CASE_KINDS: readonly ["TRAFFIC_STOP", "ARREST", "LEADERSHIP", "OTHER"];
type ExamCaseKind = (typeof EXAM_CASE_KINDS)[number];
declare const EXAM_CASE_KIND_LABEL: Record<ExamCaseKind, string>;
/** Entfernte Aufgaben – Themen/Kategorien mit diesen Namen lehnt der Server ab. */
declare const EXAM_REMOVED_TASKS: RegExp;
declare const isRemovedExamTask: (text: string | null | undefined) => boolean;
declare const rubricItemSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    points: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    label: string;
    id: string;
    points: number;
}, {
    label: string;
    id: string;
    points: number;
}>;
type RubricItem = z.infer<typeof rubricItemSchema>;
/** Typen, bei denen die Antwortmöglichkeiten gemischt werden können. */
declare const EXAM_SHUFFLE_TYPES: readonly ExamQuestionType[];
declare const questionSchema: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["SINGLE", "MULTI", "YESNO", "TEXT", "NUMBER", "ORDER", "MATCH", "GAP", "CASE"]>;
    text: z.ZodString;
    /** Antwortmöglichkeiten (Choice), Einträge in richtiger Reihenfolge (ORDER) oder linke Seite (MATCH) */
    options: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    /** MATCH: rechte Seite – matches[i] gehört zu options[i] */
    matches: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    /** richtige Antwort(en): Option-Index als Text, „ja“/„nein“, Zahl oder Stichworte (Freitext ohne Stichworte → Prüfer) */
    correct: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    points: z.ZodDefault<z.ZodNumber>;
    /** Teilpunkte (Multiple Choice, Freitext-Stichworte, Reihenfolge, Zuordnung, Lückentext) */
    partial: z.ZodDefault<z.ZodBoolean>;
    /** NUMBER: erlaubte Abweichung */
    tolerance: z.ZodDefault<z.ZodNumber>;
    /** Erklärung, die nach der Bewertung (Einsicht mit Lösungen) angezeigt wird */
    explanation: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** optionales Bild (nur https) */
    image: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** Thema (z. B. „Verkehrskontrolle“, „Festnahme“, „Rechtsgrundlagen“) – für Zufallsauswahl und Wiederholung schwacher Themen */
    topic: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    difficulty: z.ZodDefault<z.ZodEnum<["EASY", "MEDIUM", "HARD"]>>;
    /** Fallbeispiel-Art (nur CASE) */
    caseKind: z.ZodDefault<z.ZodNullable<z.ZodEnum<["TRAFFIC_STOP", "ARREST", "LEADERSHIP", "OTHER"]>>>;
    /** Kriterienkatalog für die manuelle Bewertung (Freitext ohne Stichworte und Fallbeispiele) */
    rubric: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        points: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        label: string;
        id: string;
        points: number;
    }, {
        label: string;
        id: string;
        points: number;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    options: string[];
    type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
    text: string;
    id: string;
    image: string | null;
    partial: boolean;
    points: number;
    matches: string[];
    correct: string[];
    tolerance: number;
    explanation: string | null;
    topic: string | null;
    difficulty: "MEDIUM" | "EASY" | "HARD";
    caseKind: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null;
    rubric: {
        label: string;
        id: string;
        points: number;
    }[];
}, {
    type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
    text: string;
    id: string;
    options?: string[] | undefined;
    image?: string | null | undefined;
    partial?: boolean | undefined;
    points?: number | undefined;
    matches?: string[] | undefined;
    correct?: string[] | undefined;
    tolerance?: number | undefined;
    explanation?: string | null | undefined;
    topic?: string | null | undefined;
    difficulty?: "MEDIUM" | "EASY" | "HARD" | undefined;
    caseKind?: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null | undefined;
    rubric?: {
        label: string;
        id: string;
        points: number;
    }[] | undefined;
}>;
type Question = z.infer<typeof questionSchema>;
/** Zufällige Zusammenstellung: je Regel `count` Fragen mit passendem Thema/Schwierigkeit (leer = beliebig). */
declare const drawRuleSchema: z.ZodObject<{
    topic: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    difficulty: z.ZodDefault<z.ZodNullable<z.ZodEnum<["EASY", "MEDIUM", "HARD"]>>>;
    count: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    topic: string | null;
    difficulty: "MEDIUM" | "EASY" | "HARD" | null;
    count: number;
}, {
    count: number;
    topic?: string | null | undefined;
    difficulty?: "MEDIUM" | "EASY" | "HARD" | null | undefined;
}>;
type DrawRule = z.infer<typeof drawRuleSchema>;
/**
 * Fragen nach Regeln ziehen. Bevorzugt Fragen aus `prefer` (schwache Themen der Person), sonst zufällig (`rand(n)` → 0..n-1).
 * Keine Frage wird doppelt gezogen. Reichen die Fragen für eine Regel nicht, wird genommen, was da ist (`missing` zählt den Rest).
 */
declare function drawQuestions(all: Question[], rules: DrawRule[], prefer: readonly string[], rand: (n: number) => number): {
    questions: {
        options: string[];
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        image: string | null;
        partial: boolean;
        points: number;
        matches: string[];
        correct: string[];
        tolerance: number;
        explanation: string | null;
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD";
        caseKind: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null;
        rubric: {
            label: string;
            id: string;
            points: number;
        }[];
    }[];
    missing: number;
};
/**
 * Schwache Themen eines bewerteten Versuchs: Themen, in denen weniger als `passPercent` der Punkte erreicht wurden.
 * Fragen ohne Thema zählen nicht.
 */
declare function weakTopicsOf(questions: Question[], scores: Record<string, number>, passPercent: number): string[];
/** Punkte aus dem Kriterienkatalog: Summe der vergebenen Kriterien, höchstens die Punkte der Frage. */
declare function rubricScore(q: Pick<Question, 'points' | 'rubric'>, awarded: Record<string, number>): number;
/** Fiktive Fallbeispiele als Vorlage (nur erlaubte Aufgaben: Verkehrskontrolle, Festnahme, Führungsaufgabe). */
declare const EXAM_CASE_TEMPLATES: {
    caseKind: Exclude<ExamCaseKind, 'OTHER'>;
    topic: string;
    text: string;
    points: number;
    rubric: {
        label: string;
        points: number;
    }[];
}[];
/** Gespeicherte Fragen lesen (ältere Einträge ohne neue Felder bekommen die Standardwerte, kaputte fallen weg). */
declare function parseQuestions(raw: unknown): Question[];
/** Akzeptierte Antworten je Lücke („{{50|fünfzig}}“ → ['50', 'fünfzig']). */
declare const gapAnswers: (text: string) => string[][];
/** Text ohne Lösungen (für Teilnehmer). */
declare const maskGaps: (text: string) => string;
/** Text in Abschnitte zerlegen: Zeichenketten und Lücken-Nummern. */
declare function splitGaps(text: string): (string | number)[];
/** Ist die Frage beantwortet? (Reihenfolge/Zuordnung/Lücken: alle Teile ausgefüllt) */
declare function isAnswered(q: {
    type: ExamQuestionType;
    text: string;
    options: readonly unknown[];
}, a: unknown): boolean;
/** Automatische Auswertung einer Antwort; `null` = muss manuell bewertet werden (Freitext ohne Stichworte). */
declare function gradeAnswer(q: Question, a: unknown): number | null;
/** Probleme einer Frage (für Editor und Server). `label` z. B. „Frage 3“. */
declare function questionProblems(q: Question, label: string): string[];
/** Einsicht nach der Bewertung: nichts, eigene Antworten (richtig/falsch) oder zusätzlich Lösungen und Erklärungen. */
declare const EXAM_REVIEW_MODES: readonly ["NONE", "ANSWERS", "SOLUTIONS"];
type ExamReviewMode = (typeof EXAM_REVIEW_MODES)[number];
declare const EXAM_REVIEW_LABEL: Record<ExamReviewMode, string>;
declare const EXAM_LAYOUTS: readonly ["PAGED", "LIST"];
type ExamLayout = (typeof EXAM_LAYOUTS)[number];
declare const EXAM_LAYOUT_LABEL: Record<ExamLayout, string>;
declare const EXAM_ATTEMPT_STATUSES: readonly ["IN_PROGRESS", "SUBMITTED", "GRADED", "VOIDED"];
type ExamAttemptStatus = (typeof EXAM_ATTEMPT_STATUSES)[number];
declare const EXAM_ATTEMPT_STATUS_LABEL: Record<ExamAttemptStatus, string>;
declare const examSchema: z.ZodEffects<z.ZodObject<{
    title: z.ZodString;
    description: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** Hinweise auf der Startseite vor Beginn */
    instructions: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    category: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    questions: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["SINGLE", "MULTI", "YESNO", "TEXT", "NUMBER", "ORDER", "MATCH", "GAP", "CASE"]>;
        text: z.ZodString;
        /** Antwortmöglichkeiten (Choice), Einträge in richtiger Reihenfolge (ORDER) oder linke Seite (MATCH) */
        options: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        /** MATCH: rechte Seite – matches[i] gehört zu options[i] */
        matches: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        /** richtige Antwort(en): Option-Index als Text, „ja“/„nein“, Zahl oder Stichworte (Freitext ohne Stichworte → Prüfer) */
        correct: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
        points: z.ZodDefault<z.ZodNumber>;
        /** Teilpunkte (Multiple Choice, Freitext-Stichworte, Reihenfolge, Zuordnung, Lückentext) */
        partial: z.ZodDefault<z.ZodBoolean>;
        /** NUMBER: erlaubte Abweichung */
        tolerance: z.ZodDefault<z.ZodNumber>;
        /** Erklärung, die nach der Bewertung (Einsicht mit Lösungen) angezeigt wird */
        explanation: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        /** optionales Bild (nur https) */
        image: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        /** Thema (z. B. „Verkehrskontrolle“, „Festnahme“, „Rechtsgrundlagen“) – für Zufallsauswahl und Wiederholung schwacher Themen */
        topic: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        difficulty: z.ZodDefault<z.ZodEnum<["EASY", "MEDIUM", "HARD"]>>;
        /** Fallbeispiel-Art (nur CASE) */
        caseKind: z.ZodDefault<z.ZodNullable<z.ZodEnum<["TRAFFIC_STOP", "ARREST", "LEADERSHIP", "OTHER"]>>>;
        /** Kriterienkatalog für die manuelle Bewertung (Freitext ohne Stichworte und Fallbeispiele) */
        rubric: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            label: z.ZodString;
            points: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            label: string;
            id: string;
            points: number;
        }, {
            label: string;
            id: string;
            points: number;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        options: string[];
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        image: string | null;
        partial: boolean;
        points: number;
        matches: string[];
        correct: string[];
        tolerance: number;
        explanation: string | null;
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD";
        caseKind: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null;
        rubric: {
            label: string;
            id: string;
            points: number;
        }[];
    }, {
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        options?: string[] | undefined;
        image?: string | null | undefined;
        partial?: boolean | undefined;
        points?: number | undefined;
        matches?: string[] | undefined;
        correct?: string[] | undefined;
        tolerance?: number | undefined;
        explanation?: string | null | undefined;
        topic?: string | null | undefined;
        difficulty?: "MEDIUM" | "EASY" | "HARD" | undefined;
        caseKind?: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null | undefined;
        rubric?: {
            label: string;
            id: string;
            points: number;
        }[] | undefined;
    }>, "many">>;
    questionCount: z.ZodDefault<z.ZodNumber>;
    /** Zufällige Zusammenstellung nach Thema/Schwierigkeit (leer = `questionCount` bzw. alle Fragen) */
    drawRules: z.ZodDefault<z.ZodArray<z.ZodObject<{
        topic: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        difficulty: z.ZodDefault<z.ZodNullable<z.ZodEnum<["EASY", "MEDIUM", "HARD"]>>>;
        count: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD" | null;
        count: number;
    }, {
        count: number;
        topic?: string | null | undefined;
        difficulty?: "MEDIUM" | "EASY" | "HARD" | null | undefined;
    }>, "many">>;
    passPercent: z.ZodDefault<z.ZodNumber>;
    timeLimitMin: z.ZodDefault<z.ZodNullable<z.ZodNumber>>;
    maxAttempts: z.ZodDefault<z.ZodNumber>;
    retryHours: z.ZodDefault<z.ZodNumber>;
    autoGrade: z.ZodDefault<z.ZodBoolean>;
    showResult: z.ZodDefault<z.ZodBoolean>;
    reviewMode: z.ZodDefault<z.ZodEnum<["NONE", "ANSWERS", "SOLUTIONS"]>>;
    layout: z.ZodDefault<z.ZodEnum<["PAGED", "LIST"]>>;
    shuffleQuestions: z.ZodDefault<z.ZodBoolean>;
    shuffleOptions: z.ZodDefault<z.ZodBoolean>;
    examinerIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    /** Dashboard-Rollen, die die Prüfung sehen/ablegen dürfen (leer = alle mit exam.view) */
    audienceRoleIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    trainingId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** muss vorher bestanden sein */
    requiredExamId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    availableFrom: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    availableUntil: z.ZodDefault<z.ZodNullable<z.ZodString>>;
    /** Prüfer bei Abgabe benachrichtigen, wenn manuell bewertet werden muss */
    notifyExaminers: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    category: string | null;
    title: string;
    active: boolean;
    description: string | null;
    layout: "LIST" | "PAGED";
    instructions: string | null;
    questions: {
        options: string[];
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        image: string | null;
        partial: boolean;
        points: number;
        matches: string[];
        correct: string[];
        tolerance: number;
        explanation: string | null;
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD";
        caseKind: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null;
        rubric: {
            label: string;
            id: string;
            points: number;
        }[];
    }[];
    questionCount: number;
    drawRules: {
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD" | null;
        count: number;
    }[];
    passPercent: number;
    timeLimitMin: number | null;
    maxAttempts: number;
    retryHours: number;
    autoGrade: boolean;
    showResult: boolean;
    reviewMode: "NONE" | "ANSWERS" | "SOLUTIONS";
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    examinerIds: string[];
    audienceRoleIds: string[];
    trainingId: string | null;
    requiredExamId: string | null;
    availableFrom: string | null;
    availableUntil: string | null;
    notifyExaminers: boolean;
}, {
    title: string;
    category?: string | null | undefined;
    active?: boolean | undefined;
    description?: string | null | undefined;
    layout?: "LIST" | "PAGED" | undefined;
    instructions?: string | null | undefined;
    questions?: {
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        options?: string[] | undefined;
        image?: string | null | undefined;
        partial?: boolean | undefined;
        points?: number | undefined;
        matches?: string[] | undefined;
        correct?: string[] | undefined;
        tolerance?: number | undefined;
        explanation?: string | null | undefined;
        topic?: string | null | undefined;
        difficulty?: "MEDIUM" | "EASY" | "HARD" | undefined;
        caseKind?: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null | undefined;
        rubric?: {
            label: string;
            id: string;
            points: number;
        }[] | undefined;
    }[] | undefined;
    questionCount?: number | undefined;
    drawRules?: {
        count: number;
        topic?: string | null | undefined;
        difficulty?: "MEDIUM" | "EASY" | "HARD" | null | undefined;
    }[] | undefined;
    passPercent?: number | undefined;
    timeLimitMin?: number | null | undefined;
    maxAttempts?: number | undefined;
    retryHours?: number | undefined;
    autoGrade?: boolean | undefined;
    showResult?: boolean | undefined;
    reviewMode?: "NONE" | "ANSWERS" | "SOLUTIONS" | undefined;
    shuffleQuestions?: boolean | undefined;
    shuffleOptions?: boolean | undefined;
    examinerIds?: string[] | undefined;
    audienceRoleIds?: string[] | undefined;
    trainingId?: string | null | undefined;
    requiredExamId?: string | null | undefined;
    availableFrom?: string | null | undefined;
    availableUntil?: string | null | undefined;
    notifyExaminers?: boolean | undefined;
}>, {
    category: string | null;
    title: string;
    active: boolean;
    description: string | null;
    layout: "LIST" | "PAGED";
    instructions: string | null;
    questions: {
        options: string[];
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        image: string | null;
        partial: boolean;
        points: number;
        matches: string[];
        correct: string[];
        tolerance: number;
        explanation: string | null;
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD";
        caseKind: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null;
        rubric: {
            label: string;
            id: string;
            points: number;
        }[];
    }[];
    questionCount: number;
    drawRules: {
        topic: string | null;
        difficulty: "MEDIUM" | "EASY" | "HARD" | null;
        count: number;
    }[];
    passPercent: number;
    timeLimitMin: number | null;
    maxAttempts: number;
    retryHours: number;
    autoGrade: boolean;
    showResult: boolean;
    reviewMode: "NONE" | "ANSWERS" | "SOLUTIONS";
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    examinerIds: string[];
    audienceRoleIds: string[];
    trainingId: string | null;
    requiredExamId: string | null;
    availableFrom: string | null;
    availableUntil: string | null;
    notifyExaminers: boolean;
}, {
    title: string;
    category?: string | null | undefined;
    active?: boolean | undefined;
    description?: string | null | undefined;
    layout?: "LIST" | "PAGED" | undefined;
    instructions?: string | null | undefined;
    questions?: {
        type: "YESNO" | "MULTI" | "NUMBER" | "TEXT" | "SINGLE" | "ORDER" | "MATCH" | "GAP" | "CASE";
        text: string;
        id: string;
        options?: string[] | undefined;
        image?: string | null | undefined;
        partial?: boolean | undefined;
        points?: number | undefined;
        matches?: string[] | undefined;
        correct?: string[] | undefined;
        tolerance?: number | undefined;
        explanation?: string | null | undefined;
        topic?: string | null | undefined;
        difficulty?: "MEDIUM" | "EASY" | "HARD" | undefined;
        caseKind?: "ARREST" | "OTHER" | "TRAFFIC_STOP" | "LEADERSHIP" | null | undefined;
        rubric?: {
            label: string;
            id: string;
            points: number;
        }[] | undefined;
    }[] | undefined;
    questionCount?: number | undefined;
    drawRules?: {
        count: number;
        topic?: string | null | undefined;
        difficulty?: "MEDIUM" | "EASY" | "HARD" | null | undefined;
    }[] | undefined;
    passPercent?: number | undefined;
    timeLimitMin?: number | null | undefined;
    maxAttempts?: number | undefined;
    retryHours?: number | undefined;
    autoGrade?: boolean | undefined;
    showResult?: boolean | undefined;
    reviewMode?: "NONE" | "ANSWERS" | "SOLUTIONS" | undefined;
    shuffleQuestions?: boolean | undefined;
    shuffleOptions?: boolean | undefined;
    examinerIds?: string[] | undefined;
    audienceRoleIds?: string[] | undefined;
    trainingId?: string | null | undefined;
    requiredExamId?: string | null | undefined;
    availableFrom?: string | null | undefined;
    availableUntil?: string | null | undefined;
    notifyExaminers?: boolean | undefined;
}>;
type ExamInput = z.infer<typeof examSchema>;
/** Alle Probleme einer Prüfung (Editor zeigt sie an, Server lehnt ab). */
declare function examProblems(e: Pick<ExamInput, 'title' | 'questions' | 'questionCount'> & {
    category?: string | null;
    drawRules?: DrawRule[];
}): string[];
/** Austauschformat für Import/Export einer Prüfung als JSON-Datei. */
declare const EXAM_EXPORT_FORMAT = "enrp.exam";
declare const examExportSchema: z.ZodObject<{
    format: z.ZodLiteral<"enrp.exam">;
    version: z.ZodLiteral<1>;
    exam: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    exam: Record<string, unknown>;
    format: "enrp.exam";
    version: 1;
}, {
    exam: Record<string, unknown>;
    format: "enrp.exam";
    version: 1;
}>;

/**
 * Logging (wie bei Xenon/Dyno): jede protokollierte Aktion im System kann in einen Discord-Kanal gemeldet werden –
 * je Kategorie ein Kanal, einzelne Typen mit eigenem Kanal oder ausgeschaltet. Im Dashboard steht alles im Audit-Log.
 */
declare const LOG_CATEGORIES: readonly [{
    readonly key: "einsaetze";
    readonly label: "Einsätze & Leitstelle";
    readonly emoji: "🚨";
    readonly modules: readonly ["cad", "dispatch", "incidents", "erlc", "radio", "fleet"];
}, {
    readonly key: "akten";
    readonly label: "Akten";
    readonly emoji: "🗂️";
    readonly modules: readonly ["persons", "vehicles", "wanted", "reports", "tickets", "complaints"];
}, {
    readonly key: "bewerbungen";
    readonly label: "Bewerbungen & Qualifikationen";
    readonly emoji: "📋";
    readonly modules: readonly ["applications", "qualifications"];
}, {
    readonly key: "personal";
    readonly label: "Personal & Ausbildung";
    readonly emoji: "👮";
    readonly modules: readonly ["personnel", "promotion", "dienstnummer", "training", "exam", "academy", "sek"];
}, {
    readonly key: "dienst";
    readonly label: "Dienst, Abmeldungen & Berichte";
    readonly emoji: "🕒";
    readonly modules: readonly ["team", "dutyreports", "leave"];
}, {
    readonly key: "kommunikation";
    readonly label: "Kommunikation & Discord";
    readonly emoji: "💬";
    readonly modules: readonly ["communication", "discord"];
}, {
    readonly key: "rechte";
    readonly label: "Rechte, Konten & Anmeldung";
    readonly emoji: "🔐";
    readonly modules: readonly ["permissions", "users", "auth"];
}, {
    readonly key: "einstellungen";
    readonly label: "Einstellungen & System";
    readonly emoji: "⚙️";
    readonly modules: readonly ["settings", "studio", "teamchance", "media", "locks", "export"];
}];
type LogCategoryKey = (typeof LOG_CATEGORIES)[number]['key'] | 'sonstiges';
declare const logCategoryOf: (module: string) => LogCategoryKey;
/** Bekannte Aktionen → Bereich (aus den Audit-Einträgen der API; weitere kommen aus dem Audit-Log dazu). */
declare const LOG_TYPES: Record<string, string>;
/** Standardmäßig aus (würden den Kanal fluten). */
declare const LOG_DEFAULT_OFF: Set<string>;
/** Lesbarer Name einer Aktion, z. B. „cad.incident.create“ → „Einsatz angelegt“. */
declare function logTypeLabel(action: string): string;
declare const loggingConfigSchema: z.ZodObject<{
    enabled: z.ZodDefault<z.ZodBoolean>;
    /** Kanal je Kategorie */
    categories: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    /** Abweichung je Typ: eigener Kanal oder 'off' (aus); fehlt = Kanal der Kategorie */
    types: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnion<[z.ZodString, z.ZodLiteral<"off">, z.ZodLiteral<"on">]>>>;
}, "strip", z.ZodTypeAny, {
    enabled: boolean;
    categories: Record<string, string>;
    types: Record<string, string>;
}, {
    enabled?: boolean | undefined;
    categories?: Record<string, string> | undefined;
    types?: Record<string, string> | undefined;
}>;
type LoggingConfig = z.infer<typeof loggingConfigSchema>;
/** Kanal für eine Aktion (oder null = nicht melden). */
declare function logChannelFor(cfg: LoggingConfig, module: string, action: string): string | null;

/** Rechte-Überschreibung eines Kanals: `id` = Rolle (im Backup) oder Mitglied. */
interface BackupOverwrite {
    id: string;
    type: 'role' | 'member';
    allow: string;
    deny: string;
}
interface BackupRole {
    id: string;
    name: string;
    color: number;
    hoist: boolean;
    mentionable: boolean;
    permissions: string;
    position: number;
}
/** `type`: text | voice | category | announcement | stage | forum */
interface BackupChannel {
    id: string;
    name: string;
    type: 'text' | 'voice' | 'category' | 'announcement' | 'stage' | 'forum';
    parentId: string | null;
    position: number;
    topic?: string | null;
    nsfw?: boolean;
    rateLimitPerUser?: number;
    bitrate?: number;
    userLimit?: number;
    overwrites: BackupOverwrite[];
}
interface BackupSettings {
    name: string;
    verificationLevel: number;
    defaultMessageNotifications: number;
    explicitContentFilter: number;
    afkChannelId: string | null;
    afkTimeout: number;
    systemChannelId: string | null;
}
/** Inhalt eines Discord-Server-Backups. */
interface DiscordBackupData {
    version: 1;
    guildId: string;
    everyonePermissions: string;
    roles: BackupRole[];
    channels: BackupChannel[];
    settings: BackupSettings;
}
declare const BACKUP_PARTS: readonly ["roles", "channels", "settings"];
type BackupPart = (typeof BACKUP_PARTS)[number];
declare const BACKUP_PART_LABEL: Record<BackupPart, string>;
/** Ergebnis einer Wiederherstellung (vom Bot gemeldet). */
interface BackupRestoreResult {
    created: number;
    updated: number;
    failed: number;
    errors: string[];
    parts: BackupPart[];
    at: string;
}
declare const backupConfigSchema: z.ZodObject<{
    /** Dashboard-Daten stündlich automatisch sichern */
    dataAuto: z.ZodDefault<z.ZodBoolean>;
    /** Discord-Server täglich automatisch sichern */
    discordAuto: z.ZodDefault<z.ZodBoolean>;
    /** Dashboard-Daten: so viele Tage (je ein Backup, die letzten 48 Stunden alle); Discord: so viele Backups je Server */
    keep: z.ZodDefault<z.ZodNumber>;
    /** Backup-Center 2.0: Zeitplan der automatischen Daten-Backups (Standard: stündlich wie bisher) */
    schedule: z.ZodDefault<z.ZodObject<{
        frequency: z.ZodDefault<z.ZodEnum<["off", "hourly", "daily", "weekly", "monthly"]>>;
        hour: z.ZodDefault<z.ZodNumber>;
        weekday: z.ZodDefault<z.ZodNumber>;
        monthDay: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        weekday: number;
        hour: number;
        frequency: "off" | "hourly" | "daily" | "weekly" | "monthly";
        monthDay: number;
    }, {
        weekday?: number | undefined;
        hour?: number | undefined;
        frequency?: "off" | "hourly" | "daily" | "weekly" | "monthly" | undefined;
        monthDay?: number | undefined;
    }>>;
    /** Umfang der automatischen Backups */
    autoScope: z.ZodDefault<z.ZodEnum<["FULL", "DATABASE"]>>;
    /** Backups verschlüsseln (AES-256-GCM), sofern BACKUP_ENCRYPTION_KEY gesetzt ist */
    encrypt: z.ZodDefault<z.ZodBoolean>;
    /** Statusmeldung (Erfolg/Fehler) an Systemadministratoren: Dashboard + optional privater Discord-Kanal */
    statusChannelId: z.ZodDefault<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    dataAuto: boolean;
    discordAuto: boolean;
    keep: number;
    schedule: {
        weekday: number;
        hour: number;
        frequency: "off" | "hourly" | "daily" | "weekly" | "monthly";
        monthDay: number;
    };
    autoScope: "FULL" | "DATABASE";
    encrypt: boolean;
    statusChannelId: string | null;
}, {
    dataAuto?: boolean | undefined;
    discordAuto?: boolean | undefined;
    keep?: number | undefined;
    schedule?: {
        weekday?: number | undefined;
        hour?: number | undefined;
        frequency?: "off" | "hourly" | "daily" | "weekly" | "monthly" | undefined;
        monthDay?: number | undefined;
    } | undefined;
    autoScope?: "FULL" | "DATABASE" | undefined;
    encrypt?: boolean | undefined;
    statusChannelId?: string | null | undefined;
}>;
type BackupConfig = z.infer<typeof backupConfigSchema>;

declare const mdtConfigSchema: z.ZodObject<{
    licenses: z.ZodEffects<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
    }, {
        key: string;
        label: string;
    }>, "many">, {
        key: string;
        label: string;
    }[], {
        key: string;
        label: string;
    }[]>;
    flags: z.ZodEffects<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
    } & {
        tone: z.ZodEnum<["danger", "warning", "info", "neutral"]>;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
        tone: "warning" | "danger" | "info" | "neutral";
    }, {
        key: string;
        label: string;
        tone: "warning" | "danger" | "info" | "neutral";
    }>, "many">, {
        key: string;
        label: string;
        tone: "warning" | "danger" | "info" | "neutral";
    }[], {
        key: string;
        label: string;
        tone: "warning" | "danger" | "info" | "neutral";
    }[]>;
    genders: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    licenses: {
        key: string;
        label: string;
    }[];
    flags: {
        key: string;
        label: string;
        tone: "warning" | "danger" | "info" | "neutral";
    }[];
    genders: string[];
}, {
    licenses: {
        key: string;
        label: string;
    }[];
    flags: {
        key: string;
        label: string;
        tone: "warning" | "danger" | "info" | "neutral";
    }[];
    genders: string[];
}>;
type MdtConfig = z.infer<typeof mdtConfigSchema>;
declare const DEFAULT_MDT_CONFIG: MdtConfig;
/** Personalien einer Person im MDT (alle optional; Datum als YYYY-MM-DD). */
declare const personDetailsSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    dateOfBirth: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    gender: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    job: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    nationality: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    address: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    appearance: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        skinTone: z.ZodOptional<z.ZodString>;
        hairColor: z.ZodOptional<z.ZodString>;
        eyeColor: z.ZodOptional<z.ZodString>;
        height: z.ZodOptional<z.ZodString>;
        features: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        height?: string | undefined;
        skinTone?: string | undefined;
        hairColor?: string | undefined;
        eyeColor?: string | undefined;
        features?: string | undefined;
    }, {
        height?: string | undefined;
        skinTone?: string | undefined;
        hairColor?: string | undefined;
        eyeColor?: string | undefined;
        features?: string | undefined;
    }>>>;
    licenses: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    flags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    licenses?: string[] | undefined;
    flags?: string[] | undefined;
    fullName?: string | null | undefined;
    dateOfBirth?: string | null | undefined;
    gender?: string | null | undefined;
    phone?: string | null | undefined;
    job?: string | null | undefined;
    nationality?: string | null | undefined;
    address?: string | null | undefined;
    appearance?: {
        height?: string | undefined;
        skinTone?: string | undefined;
        hairColor?: string | undefined;
        eyeColor?: string | undefined;
        features?: string | undefined;
    } | null | undefined;
}, {
    licenses?: string[] | undefined;
    flags?: string[] | undefined;
    fullName?: string | null | undefined;
    dateOfBirth?: string | null | undefined;
    gender?: string | null | undefined;
    phone?: string | null | undefined;
    job?: string | null | undefined;
    nationality?: string | null | undefined;
    address?: string | null | undefined;
    appearance?: {
        height?: string | undefined;
        skinTone?: string | undefined;
        hairColor?: string | undefined;
        eyeColor?: string | undefined;
        features?: string | undefined;
    } | null | undefined;
}>;
type PersonDetails = z.infer<typeof personDetailsSchema>;
/** Alter in Jahren aus YYYY-MM-DD (oder null). */
declare function ageOf(dob: string | null | undefined, now?: Date): number | null;

declare const fleetConfigSchema: z.ZodObject<{
    categories: z.ZodEffects<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
        icon: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
        icon: string;
    }, {
        key: string;
        label: string;
        icon: string;
    }>, "many">, {
        key: string;
        label: string;
        icon: string;
    }[], {
        key: string;
        label: string;
        icon: string;
    }[]>;
    internalStatuses: z.ZodEffects<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        label: z.ZodString;
        color: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        key: string;
        label: string;
        color: string;
    }, {
        key: string;
        label: string;
        color: string;
    }>, "many">, {
        key: string;
        label: string;
        color: string;
    }[], {
        key: string;
        label: string;
        color: string;
    }[]>;
    /** Mindestabstand zwischen zwei Abgleichen der Live-Fahrzeuge (Sekunden); der ER:LC-Abruf selbst läuft im eingestellten Server-Intervall. */
    syncSeconds: z.ZodNumber;
    /** Nicht mehr gemeldete Fahrzeuge ohne interne Daten nach so vielen Tagen löschen. */
    keepInactiveDays: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    categories: {
        key: string;
        label: string;
        icon: string;
    }[];
    internalStatuses: {
        key: string;
        label: string;
        color: string;
    }[];
    syncSeconds: number;
    keepInactiveDays: number;
}, {
    categories: {
        key: string;
        label: string;
        icon: string;
    }[];
    internalStatuses: {
        key: string;
        label: string;
        color: string;
    }[];
    syncSeconds: number;
    keepInactiveDays: number;
}>;
type FleetConfig = z.infer<typeof fleetConfigSchema>;
declare const DEFAULT_FLEET_CONFIG: FleetConfig;
/** Fahrer: die ER:LC-API meldet keinen Fahrer – Zustände für die Anzeige (nichts wird geraten). */
declare const DRIVER_STATES: {
    readonly recognized: "Fahrer erkannt";
    readonly ambiguous: "Fahrer nicht eindeutig erkennbar";
    readonly none: "Kein Fahrer erkannt";
    readonly unavailable: "Fahrerdaten nicht verfügbar";
};
type DriverState = keyof typeof DRIVER_STATES;
declare const DRIVER_HINT = "ER:LC meldet nur, wer das Fahrzeug gespawnt hat (Besitzer) \u2013 nicht, wer gerade f\u00E4hrt.";
declare const POSITION_HINT = "Position des Besitzers laut ER:LC \u2013 keine Fahrzeugposition (die API liefert keine).";
declare const fleetModelSchema: z.ZodObject<{
    name: z.ZodString;
    /** Modellname genau so, wie ER:LC ihn meldet (z. B. „Falcon Interceptor Utility 2019“) – darüber werden Live-Fahrzeuge zugeordnet. */
    erlcName: z.ZodString;
    category: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    internalCode: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    active: z.ZodOptional<z.ZodBoolean>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    department: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    category: string;
    name: string;
    erlcName: string;
    active?: boolean | undefined;
    description?: string | null | undefined;
    department?: string | null | undefined;
    tags?: string[] | undefined;
    internalCode?: string | null | undefined;
}, {
    category: string;
    name: string;
    erlcName: string;
    active?: boolean | undefined;
    description?: string | null | undefined;
    department?: string | null | undefined;
    tags?: string[] | undefined;
    internalCode?: string | null | undefined;
}>;
type FleetModelInput = z.infer<typeof fleetModelSchema>;
declare const fleetInternalSchema: z.ZodObject<{
    unitId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    internalStatus: z.ZodOptional<z.ZodString>;
    internalCode: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    notes: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    notes?: string | null | undefined;
    tags?: string[] | undefined;
    internalCode?: string | null | undefined;
    unitId?: string | null | undefined;
    internalStatus?: string | undefined;
}, {
    notes?: string | null | undefined;
    tags?: string[] | undefined;
    internalCode?: string | null | undefined;
    unitId?: string | null | undefined;
    internalStatus?: string | undefined;
}>;
type FleetInternalInput = z.infer<typeof fleetInternalSchema>;

/**
 * Discord Message Builder (Discohook-artig): Nachrichtengruppen aus mehreren Discord-Nachrichten mit Text, Embeds und
 * Komponenten (Buttons, Auswahlmenü). Gemeinsam für Dashboard (Editor + Vorschau), API (Prüfung + Versand) und Bot.
 *
 * Gespeichert wird bewusst „locker“ (Entwürfe dürfen unfertig sein). Vor dem Versand prüft `validateMbDocument` streng gegen
 * die Discord-Limits; `toDiscordPayload` erzeugt den JSON-Body im Format der Discord-REST-API (Create Message / Execute Webhook).
 */
/** Discord-API-Limits (https://discord.com/developers/docs/resources/message, …/channel#embed-limits, …/components). */
declare const DISCORD_LIMITS: {
    readonly content: 2000;
    readonly embedsPerMessage: 10;
    readonly embedTotal: 6000;
    readonly title: 256;
    readonly description: 4096;
    readonly fields: 25;
    readonly fieldName: 256;
    readonly fieldValue: 1024;
    readonly footerText: 2048;
    readonly authorName: 256;
    readonly actionRows: 5;
    readonly buttonsPerRow: 5;
    readonly buttonLabel: 80;
    readonly customId: 100;
    readonly linkUrl: 512;
    readonly selectOptions: 25;
    readonly selectPlaceholder: 150;
    readonly optionLabel: 100;
    readonly optionValue: 100;
    readonly optionDescription: 100;
    readonly webhookUsername: 80;
};
/** Interne Obergrenzen (kein Discord-Limit): eine Gruppe, Länge sonstiger URLs. */
declare const MB_LIMITS: {
    readonly messagesPerGroup: 10;
    readonly url: 2048;
    readonly replyText: 2000;
};
declare const MB_BUTTON_STYLES: readonly ["primary", "secondary", "success", "danger"];
type MbButtonStyle = (typeof MB_BUTTON_STYLES)[number];
/** Was ein interaktiver Button / eine Menü-Option tut. Ohne definierte Aktion wird kein interaktiver Button gesendet. */
declare const mbActionSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    type: z.ZodLiteral<"reply">;
    text: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "reply";
    text: string;
}, {
    type: "reply";
    text?: string | undefined;
}>, z.ZodObject<{
    type: z.ZodLiteral<"role">;
    roleId: z.ZodDefault<z.ZodString>;
    mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
}, "strip", z.ZodTypeAny, {
    type: "role";
    roleId: string;
    mode: "remove" | "add" | "toggle";
}, {
    type: "role";
    roleId?: string | undefined;
    mode?: "remove" | "add" | "toggle" | undefined;
}>]>;
type MbAction = z.infer<typeof mbActionSchema>;
declare const mbButtonSchema: z.ZodObject<{
    id: z.ZodString;
    /** link = öffnet eine URL (keine Interaktion nötig); action = führt eine definierte Aktion im Bot aus */
    kind: z.ZodDefault<z.ZodEnum<["link", "action"]>>;
    label: z.ZodDefault<z.ZodString>;
    emoji: z.ZodDefault<z.ZodString>;
    style: z.ZodDefault<z.ZodEnum<["primary", "secondary", "success", "danger"]>>;
    url: z.ZodDefault<z.ZodString>;
    disabled: z.ZodDefault<z.ZodBoolean>;
    action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
        type: z.ZodLiteral<"reply">;
        text: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: "reply";
        text: string;
    }, {
        type: "reply";
        text?: string | undefined;
    }>, z.ZodObject<{
        type: z.ZodLiteral<"role">;
        roleId: z.ZodDefault<z.ZodString>;
        mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
    }, "strip", z.ZodTypeAny, {
        type: "role";
        roleId: string;
        mode: "remove" | "add" | "toggle";
    }, {
        type: "role";
        roleId?: string | undefined;
        mode?: "remove" | "add" | "toggle" | undefined;
    }>]>>;
    /**
     * Nur beim Bearbeiten einer aus Discord geladenen Nachricht: vorhandene custom_id eines fremden Buttons (z. B. Ticket-Panel)
     * unverändert übernehmen. Die API erlaubt nur custom_ids, die in der geladenen Nachricht schon standen.
     */
    keepCustomId: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    label: string;
    kind: "action" | "link";
    action: {
        type: "reply";
        text: string;
    } | {
        type: "role";
        roleId: string;
        mode: "remove" | "add" | "toggle";
    };
    id: string;
    emoji: string;
    style: "danger" | "secondary" | "success" | "primary";
    url: string;
    disabled: boolean;
    keepCustomId: string;
}, {
    id: string;
    label?: string | undefined;
    kind?: "action" | "link" | undefined;
    action?: {
        type: "reply";
        text?: string | undefined;
    } | {
        type: "role";
        roleId?: string | undefined;
        mode?: "remove" | "add" | "toggle" | undefined;
    } | undefined;
    emoji?: string | undefined;
    style?: "danger" | "secondary" | "success" | "primary" | undefined;
    url?: string | undefined;
    disabled?: boolean | undefined;
    keepCustomId?: string | undefined;
}>;
type MbButton = z.infer<typeof mbButtonSchema>;
declare const mbSelectOptionSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodString>;
    emoji: z.ZodDefault<z.ZodString>;
    action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
        type: z.ZodLiteral<"reply">;
        text: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: "reply";
        text: string;
    }, {
        type: "reply";
        text?: string | undefined;
    }>, z.ZodObject<{
        type: z.ZodLiteral<"role">;
        roleId: z.ZodDefault<z.ZodString>;
        mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
    }, "strip", z.ZodTypeAny, {
        type: "role";
        roleId: string;
        mode: "remove" | "add" | "toggle";
    }, {
        type: "role";
        roleId?: string | undefined;
        mode?: "remove" | "add" | "toggle" | undefined;
    }>]>>;
}, "strip", z.ZodTypeAny, {
    label: string;
    action: {
        type: "reply";
        text: string;
    } | {
        type: "role";
        roleId: string;
        mode: "remove" | "add" | "toggle";
    };
    id: string;
    emoji: string;
    description: string;
}, {
    id: string;
    label?: string | undefined;
    action?: {
        type: "reply";
        text?: string | undefined;
    } | {
        type: "role";
        roleId?: string | undefined;
        mode?: "remove" | "add" | "toggle" | undefined;
    } | undefined;
    emoji?: string | undefined;
    description?: string | undefined;
}>;
type MbSelectOption = z.infer<typeof mbSelectOptionSchema>;
declare const mbRowSchema: z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
    id: z.ZodString;
    type: z.ZodLiteral<"buttons">;
    buttons: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        /** link = öffnet eine URL (keine Interaktion nötig); action = führt eine definierte Aktion im Bot aus */
        kind: z.ZodDefault<z.ZodEnum<["link", "action"]>>;
        label: z.ZodDefault<z.ZodString>;
        emoji: z.ZodDefault<z.ZodString>;
        style: z.ZodDefault<z.ZodEnum<["primary", "secondary", "success", "danger"]>>;
        url: z.ZodDefault<z.ZodString>;
        disabled: z.ZodDefault<z.ZodBoolean>;
        action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
            type: z.ZodLiteral<"reply">;
            text: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: "reply";
            text: string;
        }, {
            type: "reply";
            text?: string | undefined;
        }>, z.ZodObject<{
            type: z.ZodLiteral<"role">;
            roleId: z.ZodDefault<z.ZodString>;
            mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
        }, "strip", z.ZodTypeAny, {
            type: "role";
            roleId: string;
            mode: "remove" | "add" | "toggle";
        }, {
            type: "role";
            roleId?: string | undefined;
            mode?: "remove" | "add" | "toggle" | undefined;
        }>]>>;
        /**
         * Nur beim Bearbeiten einer aus Discord geladenen Nachricht: vorhandene custom_id eines fremden Buttons (z. B. Ticket-Panel)
         * unverändert übernehmen. Die API erlaubt nur custom_ids, die in der geladenen Nachricht schon standen.
         */
        keepCustomId: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        kind: "action" | "link";
        action: {
            type: "reply";
            text: string;
        } | {
            type: "role";
            roleId: string;
            mode: "remove" | "add" | "toggle";
        };
        id: string;
        emoji: string;
        style: "danger" | "secondary" | "success" | "primary";
        url: string;
        disabled: boolean;
        keepCustomId: string;
    }, {
        id: string;
        label?: string | undefined;
        kind?: "action" | "link" | undefined;
        action?: {
            type: "reply";
            text?: string | undefined;
        } | {
            type: "role";
            roleId?: string | undefined;
            mode?: "remove" | "add" | "toggle" | undefined;
        } | undefined;
        emoji?: string | undefined;
        style?: "danger" | "secondary" | "success" | "primary" | undefined;
        url?: string | undefined;
        disabled?: boolean | undefined;
        keepCustomId?: string | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    type: "buttons";
    id: string;
    buttons: {
        label: string;
        kind: "action" | "link";
        action: {
            type: "reply";
            text: string;
        } | {
            type: "role";
            roleId: string;
            mode: "remove" | "add" | "toggle";
        };
        id: string;
        emoji: string;
        style: "danger" | "secondary" | "success" | "primary";
        url: string;
        disabled: boolean;
        keepCustomId: string;
    }[];
}, {
    type: "buttons";
    id: string;
    buttons?: {
        id: string;
        label?: string | undefined;
        kind?: "action" | "link" | undefined;
        action?: {
            type: "reply";
            text?: string | undefined;
        } | {
            type: "role";
            roleId?: string | undefined;
            mode?: "remove" | "add" | "toggle" | undefined;
        } | undefined;
        emoji?: string | undefined;
        style?: "danger" | "secondary" | "success" | "primary" | undefined;
        url?: string | undefined;
        disabled?: boolean | undefined;
        keepCustomId?: string | undefined;
    }[] | undefined;
}>, z.ZodObject<{
    id: z.ZodString;
    type: z.ZodLiteral<"select">;
    placeholder: z.ZodDefault<z.ZodString>;
    disabled: z.ZodDefault<z.ZodBoolean>;
    options: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodDefault<z.ZodString>;
        description: z.ZodDefault<z.ZodString>;
        emoji: z.ZodDefault<z.ZodString>;
        action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
            type: z.ZodLiteral<"reply">;
            text: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: "reply";
            text: string;
        }, {
            type: "reply";
            text?: string | undefined;
        }>, z.ZodObject<{
            type: z.ZodLiteral<"role">;
            roleId: z.ZodDefault<z.ZodString>;
            mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
        }, "strip", z.ZodTypeAny, {
            type: "role";
            roleId: string;
            mode: "remove" | "add" | "toggle";
        }, {
            type: "role";
            roleId?: string | undefined;
            mode?: "remove" | "add" | "toggle" | undefined;
        }>]>>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        action: {
            type: "reply";
            text: string;
        } | {
            type: "role";
            roleId: string;
            mode: "remove" | "add" | "toggle";
        };
        id: string;
        emoji: string;
        description: string;
    }, {
        id: string;
        label?: string | undefined;
        action?: {
            type: "reply";
            text?: string | undefined;
        } | {
            type: "role";
            roleId?: string | undefined;
            mode?: "remove" | "add" | "toggle" | undefined;
        } | undefined;
        emoji?: string | undefined;
        description?: string | undefined;
    }>, "many">>;
    /** Mindest-/Höchstanzahl gewählter Optionen (Discord: 0–25 bzw. 1–25). minValues ≥ 1 = Pflichtauswahl. */
    minValues: z.ZodDefault<z.ZodNumber>;
    maxValues: z.ZodDefault<z.ZodNumber>;
    keepCustomId: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    options: {
        label: string;
        action: {
            type: "reply";
            text: string;
        } | {
            type: "role";
            roleId: string;
            mode: "remove" | "add" | "toggle";
        };
        id: string;
        emoji: string;
        description: string;
    }[];
    type: "select";
    id: string;
    placeholder: string;
    disabled: boolean;
    keepCustomId: string;
    minValues: number;
    maxValues: number;
}, {
    type: "select";
    id: string;
    options?: {
        id: string;
        label?: string | undefined;
        action?: {
            type: "reply";
            text?: string | undefined;
        } | {
            type: "role";
            roleId?: string | undefined;
            mode?: "remove" | "add" | "toggle" | undefined;
        } | undefined;
        emoji?: string | undefined;
        description?: string | undefined;
    }[] | undefined;
    placeholder?: string | undefined;
    disabled?: boolean | undefined;
    keepCustomId?: string | undefined;
    minValues?: number | undefined;
    maxValues?: number | undefined;
}>]>;
type MbRow = z.infer<typeof mbRowSchema>;
declare const mbFieldSchema: z.ZodObject<{
    id: z.ZodString;
    name: z.ZodDefault<z.ZodString>;
    value: z.ZodDefault<z.ZodString>;
    inline: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    value: string;
    id: string;
    name: string;
    inline: boolean;
}, {
    id: string;
    value?: string | undefined;
    name?: string | undefined;
    inline?: boolean | undefined;
}>;
type MbField = z.infer<typeof mbFieldSchema>;
declare const mbEmbedSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodDefault<z.ZodString>;
    url: z.ZodDefault<z.ZodString>;
    description: z.ZodDefault<z.ZodString>;
    /** `#rrggbb` oder leer (= keine Farbe) */
    color: z.ZodDefault<z.ZodString>;
    authorName: z.ZodDefault<z.ZodString>;
    authorUrl: z.ZodDefault<z.ZodString>;
    authorIconUrl: z.ZodDefault<z.ZodString>;
    thumbnailUrl: z.ZodDefault<z.ZodString>;
    imageUrl: z.ZodDefault<z.ZodString>;
    footerText: z.ZodDefault<z.ZodString>;
    footerIconUrl: z.ZodDefault<z.ZodString>;
    /** none = ohne, send = Zeitpunkt des Versands, custom = `timestampAt` */
    timestamp: z.ZodDefault<z.ZodEnum<["none", "send", "custom"]>>;
    timestampAt: z.ZodDefault<z.ZodString>;
    fields: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodDefault<z.ZodString>;
        value: z.ZodDefault<z.ZodString>;
        inline: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        value: string;
        id: string;
        name: string;
        inline: boolean;
    }, {
        id: string;
        value?: string | undefined;
        name?: string | undefined;
        inline?: boolean | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    title: string;
    id: string;
    color: string;
    timestamp: "send" | "custom" | "none";
    fields: {
        value: string;
        id: string;
        name: string;
        inline: boolean;
    }[];
    description: string;
    url: string;
    authorName: string;
    authorUrl: string;
    authorIconUrl: string;
    thumbnailUrl: string;
    imageUrl: string;
    footerText: string;
    footerIconUrl: string;
    timestampAt: string;
}, {
    id: string;
    title?: string | undefined;
    color?: string | undefined;
    timestamp?: "send" | "custom" | "none" | undefined;
    fields?: {
        id: string;
        value?: string | undefined;
        name?: string | undefined;
        inline?: boolean | undefined;
    }[] | undefined;
    description?: string | undefined;
    url?: string | undefined;
    authorName?: string | undefined;
    authorUrl?: string | undefined;
    authorIconUrl?: string | undefined;
    thumbnailUrl?: string | undefined;
    imageUrl?: string | undefined;
    footerText?: string | undefined;
    footerIconUrl?: string | undefined;
    timestampAt?: string | undefined;
}>;
type MbEmbed = z.infer<typeof mbEmbedSchema>;
declare const mbMessageSchema: z.ZodObject<{
    id: z.ZodString;
    content: z.ZodDefault<z.ZodString>;
    embeds: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        title: z.ZodDefault<z.ZodString>;
        url: z.ZodDefault<z.ZodString>;
        description: z.ZodDefault<z.ZodString>;
        /** `#rrggbb` oder leer (= keine Farbe) */
        color: z.ZodDefault<z.ZodString>;
        authorName: z.ZodDefault<z.ZodString>;
        authorUrl: z.ZodDefault<z.ZodString>;
        authorIconUrl: z.ZodDefault<z.ZodString>;
        thumbnailUrl: z.ZodDefault<z.ZodString>;
        imageUrl: z.ZodDefault<z.ZodString>;
        footerText: z.ZodDefault<z.ZodString>;
        footerIconUrl: z.ZodDefault<z.ZodString>;
        /** none = ohne, send = Zeitpunkt des Versands, custom = `timestampAt` */
        timestamp: z.ZodDefault<z.ZodEnum<["none", "send", "custom"]>>;
        timestampAt: z.ZodDefault<z.ZodString>;
        fields: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            name: z.ZodDefault<z.ZodString>;
            value: z.ZodDefault<z.ZodString>;
            inline: z.ZodDefault<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            value: string;
            id: string;
            name: string;
            inline: boolean;
        }, {
            id: string;
            value?: string | undefined;
            name?: string | undefined;
            inline?: boolean | undefined;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        title: string;
        id: string;
        color: string;
        timestamp: "send" | "custom" | "none";
        fields: {
            value: string;
            id: string;
            name: string;
            inline: boolean;
        }[];
        description: string;
        url: string;
        authorName: string;
        authorUrl: string;
        authorIconUrl: string;
        thumbnailUrl: string;
        imageUrl: string;
        footerText: string;
        footerIconUrl: string;
        timestampAt: string;
    }, {
        id: string;
        title?: string | undefined;
        color?: string | undefined;
        timestamp?: "send" | "custom" | "none" | undefined;
        fields?: {
            id: string;
            value?: string | undefined;
            name?: string | undefined;
            inline?: boolean | undefined;
        }[] | undefined;
        description?: string | undefined;
        url?: string | undefined;
        authorName?: string | undefined;
        authorUrl?: string | undefined;
        authorIconUrl?: string | undefined;
        thumbnailUrl?: string | undefined;
        imageUrl?: string | undefined;
        footerText?: string | undefined;
        footerIconUrl?: string | undefined;
        timestampAt?: string | undefined;
    }>, "many">>;
    rows: z.ZodDefault<z.ZodArray<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
        id: z.ZodString;
        type: z.ZodLiteral<"buttons">;
        buttons: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            /** link = öffnet eine URL (keine Interaktion nötig); action = führt eine definierte Aktion im Bot aus */
            kind: z.ZodDefault<z.ZodEnum<["link", "action"]>>;
            label: z.ZodDefault<z.ZodString>;
            emoji: z.ZodDefault<z.ZodString>;
            style: z.ZodDefault<z.ZodEnum<["primary", "secondary", "success", "danger"]>>;
            url: z.ZodDefault<z.ZodString>;
            disabled: z.ZodDefault<z.ZodBoolean>;
            action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                type: z.ZodLiteral<"reply">;
                text: z.ZodDefault<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: "reply";
                text: string;
            }, {
                type: "reply";
                text?: string | undefined;
            }>, z.ZodObject<{
                type: z.ZodLiteral<"role">;
                roleId: z.ZodDefault<z.ZodString>;
                mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
            }, "strip", z.ZodTypeAny, {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            }, {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            }>]>>;
            /**
             * Nur beim Bearbeiten einer aus Discord geladenen Nachricht: vorhandene custom_id eines fremden Buttons (z. B. Ticket-Panel)
             * unverändert übernehmen. Die API erlaubt nur custom_ids, die in der geladenen Nachricht schon standen.
             */
            keepCustomId: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            label: string;
            kind: "action" | "link";
            action: {
                type: "reply";
                text: string;
            } | {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            };
            id: string;
            emoji: string;
            style: "danger" | "secondary" | "success" | "primary";
            url: string;
            disabled: boolean;
            keepCustomId: string;
        }, {
            id: string;
            label?: string | undefined;
            kind?: "action" | "link" | undefined;
            action?: {
                type: "reply";
                text?: string | undefined;
            } | {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            } | undefined;
            emoji?: string | undefined;
            style?: "danger" | "secondary" | "success" | "primary" | undefined;
            url?: string | undefined;
            disabled?: boolean | undefined;
            keepCustomId?: string | undefined;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        type: "buttons";
        id: string;
        buttons: {
            label: string;
            kind: "action" | "link";
            action: {
                type: "reply";
                text: string;
            } | {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            };
            id: string;
            emoji: string;
            style: "danger" | "secondary" | "success" | "primary";
            url: string;
            disabled: boolean;
            keepCustomId: string;
        }[];
    }, {
        type: "buttons";
        id: string;
        buttons?: {
            id: string;
            label?: string | undefined;
            kind?: "action" | "link" | undefined;
            action?: {
                type: "reply";
                text?: string | undefined;
            } | {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            } | undefined;
            emoji?: string | undefined;
            style?: "danger" | "secondary" | "success" | "primary" | undefined;
            url?: string | undefined;
            disabled?: boolean | undefined;
            keepCustomId?: string | undefined;
        }[] | undefined;
    }>, z.ZodObject<{
        id: z.ZodString;
        type: z.ZodLiteral<"select">;
        placeholder: z.ZodDefault<z.ZodString>;
        disabled: z.ZodDefault<z.ZodBoolean>;
        options: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            label: z.ZodDefault<z.ZodString>;
            description: z.ZodDefault<z.ZodString>;
            emoji: z.ZodDefault<z.ZodString>;
            action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                type: z.ZodLiteral<"reply">;
                text: z.ZodDefault<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                type: "reply";
                text: string;
            }, {
                type: "reply";
                text?: string | undefined;
            }>, z.ZodObject<{
                type: z.ZodLiteral<"role">;
                roleId: z.ZodDefault<z.ZodString>;
                mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
            }, "strip", z.ZodTypeAny, {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            }, {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            }>]>>;
        }, "strip", z.ZodTypeAny, {
            label: string;
            action: {
                type: "reply";
                text: string;
            } | {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            };
            id: string;
            emoji: string;
            description: string;
        }, {
            id: string;
            label?: string | undefined;
            action?: {
                type: "reply";
                text?: string | undefined;
            } | {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            } | undefined;
            emoji?: string | undefined;
            description?: string | undefined;
        }>, "many">>;
        /** Mindest-/Höchstanzahl gewählter Optionen (Discord: 0–25 bzw. 1–25). minValues ≥ 1 = Pflichtauswahl. */
        minValues: z.ZodDefault<z.ZodNumber>;
        maxValues: z.ZodDefault<z.ZodNumber>;
        keepCustomId: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        options: {
            label: string;
            action: {
                type: "reply";
                text: string;
            } | {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            };
            id: string;
            emoji: string;
            description: string;
        }[];
        type: "select";
        id: string;
        placeholder: string;
        disabled: boolean;
        keepCustomId: string;
        minValues: number;
        maxValues: number;
    }, {
        type: "select";
        id: string;
        options?: {
            id: string;
            label?: string | undefined;
            action?: {
                type: "reply";
                text?: string | undefined;
            } | {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            } | undefined;
            emoji?: string | undefined;
            description?: string | undefined;
        }[] | undefined;
        placeholder?: string | undefined;
        disabled?: boolean | undefined;
        keepCustomId?: string | undefined;
        minValues?: number | undefined;
        maxValues?: number | undefined;
    }>]>, "many">>;
    /** Wer wirklich gepingt wird. @everyone/@here nur, wenn ausdrücklich eingeschaltet. */
    mentions: z.ZodDefault<z.ZodObject<{
        users: z.ZodDefault<z.ZodBoolean>;
        roles: z.ZodDefault<z.ZodBoolean>;
        everyone: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        roles: boolean;
        users: boolean;
        everyone: boolean;
    }, {
        roles?: boolean | undefined;
        users?: boolean | undefined;
        everyone?: boolean | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    content: string;
    embeds: {
        title: string;
        id: string;
        color: string;
        timestamp: "send" | "custom" | "none";
        fields: {
            value: string;
            id: string;
            name: string;
            inline: boolean;
        }[];
        description: string;
        url: string;
        authorName: string;
        authorUrl: string;
        authorIconUrl: string;
        thumbnailUrl: string;
        imageUrl: string;
        footerText: string;
        footerIconUrl: string;
        timestampAt: string;
    }[];
    rows: ({
        type: "buttons";
        id: string;
        buttons: {
            label: string;
            kind: "action" | "link";
            action: {
                type: "reply";
                text: string;
            } | {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            };
            id: string;
            emoji: string;
            style: "danger" | "secondary" | "success" | "primary";
            url: string;
            disabled: boolean;
            keepCustomId: string;
        }[];
    } | {
        options: {
            label: string;
            action: {
                type: "reply";
                text: string;
            } | {
                type: "role";
                roleId: string;
                mode: "remove" | "add" | "toggle";
            };
            id: string;
            emoji: string;
            description: string;
        }[];
        type: "select";
        id: string;
        placeholder: string;
        disabled: boolean;
        keepCustomId: string;
        minValues: number;
        maxValues: number;
    })[];
    mentions: {
        roles: boolean;
        users: boolean;
        everyone: boolean;
    };
}, {
    id: string;
    content?: string | undefined;
    embeds?: {
        id: string;
        title?: string | undefined;
        color?: string | undefined;
        timestamp?: "send" | "custom" | "none" | undefined;
        fields?: {
            id: string;
            value?: string | undefined;
            name?: string | undefined;
            inline?: boolean | undefined;
        }[] | undefined;
        description?: string | undefined;
        url?: string | undefined;
        authorName?: string | undefined;
        authorUrl?: string | undefined;
        authorIconUrl?: string | undefined;
        thumbnailUrl?: string | undefined;
        imageUrl?: string | undefined;
        footerText?: string | undefined;
        footerIconUrl?: string | undefined;
        timestampAt?: string | undefined;
    }[] | undefined;
    rows?: ({
        type: "buttons";
        id: string;
        buttons?: {
            id: string;
            label?: string | undefined;
            kind?: "action" | "link" | undefined;
            action?: {
                type: "reply";
                text?: string | undefined;
            } | {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            } | undefined;
            emoji?: string | undefined;
            style?: "danger" | "secondary" | "success" | "primary" | undefined;
            url?: string | undefined;
            disabled?: boolean | undefined;
            keepCustomId?: string | undefined;
        }[] | undefined;
    } | {
        type: "select";
        id: string;
        options?: {
            id: string;
            label?: string | undefined;
            action?: {
                type: "reply";
                text?: string | undefined;
            } | {
                type: "role";
                roleId?: string | undefined;
                mode?: "remove" | "add" | "toggle" | undefined;
            } | undefined;
            emoji?: string | undefined;
            description?: string | undefined;
        }[] | undefined;
        placeholder?: string | undefined;
        disabled?: boolean | undefined;
        keepCustomId?: string | undefined;
        minValues?: number | undefined;
        maxValues?: number | undefined;
    })[] | undefined;
    mentions?: {
        roles?: boolean | undefined;
        users?: boolean | undefined;
        everyone?: boolean | undefined;
    } | undefined;
}>;
type MbMessage = z.infer<typeof mbMessageSchema>;
/** Inhalt eines Entwurfs bzw. einer Vorlage. */
declare const mbDocumentDataSchema: z.ZodObject<{
    messages: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        content: z.ZodDefault<z.ZodString>;
        embeds: z.ZodDefault<z.ZodArray<z.ZodObject<{
            id: z.ZodString;
            title: z.ZodDefault<z.ZodString>;
            url: z.ZodDefault<z.ZodString>;
            description: z.ZodDefault<z.ZodString>;
            /** `#rrggbb` oder leer (= keine Farbe) */
            color: z.ZodDefault<z.ZodString>;
            authorName: z.ZodDefault<z.ZodString>;
            authorUrl: z.ZodDefault<z.ZodString>;
            authorIconUrl: z.ZodDefault<z.ZodString>;
            thumbnailUrl: z.ZodDefault<z.ZodString>;
            imageUrl: z.ZodDefault<z.ZodString>;
            footerText: z.ZodDefault<z.ZodString>;
            footerIconUrl: z.ZodDefault<z.ZodString>;
            /** none = ohne, send = Zeitpunkt des Versands, custom = `timestampAt` */
            timestamp: z.ZodDefault<z.ZodEnum<["none", "send", "custom"]>>;
            timestampAt: z.ZodDefault<z.ZodString>;
            fields: z.ZodDefault<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                name: z.ZodDefault<z.ZodString>;
                value: z.ZodDefault<z.ZodString>;
                inline: z.ZodDefault<z.ZodBoolean>;
            }, "strip", z.ZodTypeAny, {
                value: string;
                id: string;
                name: string;
                inline: boolean;
            }, {
                id: string;
                value?: string | undefined;
                name?: string | undefined;
                inline?: boolean | undefined;
            }>, "many">>;
        }, "strip", z.ZodTypeAny, {
            title: string;
            id: string;
            color: string;
            timestamp: "send" | "custom" | "none";
            fields: {
                value: string;
                id: string;
                name: string;
                inline: boolean;
            }[];
            description: string;
            url: string;
            authorName: string;
            authorUrl: string;
            authorIconUrl: string;
            thumbnailUrl: string;
            imageUrl: string;
            footerText: string;
            footerIconUrl: string;
            timestampAt: string;
        }, {
            id: string;
            title?: string | undefined;
            color?: string | undefined;
            timestamp?: "send" | "custom" | "none" | undefined;
            fields?: {
                id: string;
                value?: string | undefined;
                name?: string | undefined;
                inline?: boolean | undefined;
            }[] | undefined;
            description?: string | undefined;
            url?: string | undefined;
            authorName?: string | undefined;
            authorUrl?: string | undefined;
            authorIconUrl?: string | undefined;
            thumbnailUrl?: string | undefined;
            imageUrl?: string | undefined;
            footerText?: string | undefined;
            footerIconUrl?: string | undefined;
            timestampAt?: string | undefined;
        }>, "many">>;
        rows: z.ZodDefault<z.ZodArray<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
            id: z.ZodString;
            type: z.ZodLiteral<"buttons">;
            buttons: z.ZodDefault<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                /** link = öffnet eine URL (keine Interaktion nötig); action = führt eine definierte Aktion im Bot aus */
                kind: z.ZodDefault<z.ZodEnum<["link", "action"]>>;
                label: z.ZodDefault<z.ZodString>;
                emoji: z.ZodDefault<z.ZodString>;
                style: z.ZodDefault<z.ZodEnum<["primary", "secondary", "success", "danger"]>>;
                url: z.ZodDefault<z.ZodString>;
                disabled: z.ZodDefault<z.ZodBoolean>;
                action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                    type: z.ZodLiteral<"reply">;
                    text: z.ZodDefault<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: "reply";
                    text: string;
                }, {
                    type: "reply";
                    text?: string | undefined;
                }>, z.ZodObject<{
                    type: z.ZodLiteral<"role">;
                    roleId: z.ZodDefault<z.ZodString>;
                    mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
                }, "strip", z.ZodTypeAny, {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                }, {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                }>]>>;
                /**
                 * Nur beim Bearbeiten einer aus Discord geladenen Nachricht: vorhandene custom_id eines fremden Buttons (z. B. Ticket-Panel)
                 * unverändert übernehmen. Die API erlaubt nur custom_ids, die in der geladenen Nachricht schon standen.
                 */
                keepCustomId: z.ZodDefault<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                label: string;
                kind: "action" | "link";
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                style: "danger" | "secondary" | "success" | "primary";
                url: string;
                disabled: boolean;
                keepCustomId: string;
            }, {
                id: string;
                label?: string | undefined;
                kind?: "action" | "link" | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                style?: "danger" | "secondary" | "success" | "primary" | undefined;
                url?: string | undefined;
                disabled?: boolean | undefined;
                keepCustomId?: string | undefined;
            }>, "many">>;
        }, "strip", z.ZodTypeAny, {
            type: "buttons";
            id: string;
            buttons: {
                label: string;
                kind: "action" | "link";
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                style: "danger" | "secondary" | "success" | "primary";
                url: string;
                disabled: boolean;
                keepCustomId: string;
            }[];
        }, {
            type: "buttons";
            id: string;
            buttons?: {
                id: string;
                label?: string | undefined;
                kind?: "action" | "link" | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                style?: "danger" | "secondary" | "success" | "primary" | undefined;
                url?: string | undefined;
                disabled?: boolean | undefined;
                keepCustomId?: string | undefined;
            }[] | undefined;
        }>, z.ZodObject<{
            id: z.ZodString;
            type: z.ZodLiteral<"select">;
            placeholder: z.ZodDefault<z.ZodString>;
            disabled: z.ZodDefault<z.ZodBoolean>;
            options: z.ZodDefault<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                label: z.ZodDefault<z.ZodString>;
                description: z.ZodDefault<z.ZodString>;
                emoji: z.ZodDefault<z.ZodString>;
                action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                    type: z.ZodLiteral<"reply">;
                    text: z.ZodDefault<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    type: "reply";
                    text: string;
                }, {
                    type: "reply";
                    text?: string | undefined;
                }>, z.ZodObject<{
                    type: z.ZodLiteral<"role">;
                    roleId: z.ZodDefault<z.ZodString>;
                    mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
                }, "strip", z.ZodTypeAny, {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                }, {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                }>]>>;
            }, "strip", z.ZodTypeAny, {
                label: string;
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                description: string;
            }, {
                id: string;
                label?: string | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                description?: string | undefined;
            }>, "many">>;
            /** Mindest-/Höchstanzahl gewählter Optionen (Discord: 0–25 bzw. 1–25). minValues ≥ 1 = Pflichtauswahl. */
            minValues: z.ZodDefault<z.ZodNumber>;
            maxValues: z.ZodDefault<z.ZodNumber>;
            keepCustomId: z.ZodDefault<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            options: {
                label: string;
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                description: string;
            }[];
            type: "select";
            id: string;
            placeholder: string;
            disabled: boolean;
            keepCustomId: string;
            minValues: number;
            maxValues: number;
        }, {
            type: "select";
            id: string;
            options?: {
                id: string;
                label?: string | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                description?: string | undefined;
            }[] | undefined;
            placeholder?: string | undefined;
            disabled?: boolean | undefined;
            keepCustomId?: string | undefined;
            minValues?: number | undefined;
            maxValues?: number | undefined;
        }>]>, "many">>;
        /** Wer wirklich gepingt wird. @everyone/@here nur, wenn ausdrücklich eingeschaltet. */
        mentions: z.ZodDefault<z.ZodObject<{
            users: z.ZodDefault<z.ZodBoolean>;
            roles: z.ZodDefault<z.ZodBoolean>;
            everyone: z.ZodDefault<z.ZodBoolean>;
        }, "strip", z.ZodTypeAny, {
            roles: boolean;
            users: boolean;
            everyone: boolean;
        }, {
            roles?: boolean | undefined;
            users?: boolean | undefined;
            everyone?: boolean | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        content: string;
        embeds: {
            title: string;
            id: string;
            color: string;
            timestamp: "send" | "custom" | "none";
            fields: {
                value: string;
                id: string;
                name: string;
                inline: boolean;
            }[];
            description: string;
            url: string;
            authorName: string;
            authorUrl: string;
            authorIconUrl: string;
            thumbnailUrl: string;
            imageUrl: string;
            footerText: string;
            footerIconUrl: string;
            timestampAt: string;
        }[];
        rows: ({
            type: "buttons";
            id: string;
            buttons: {
                label: string;
                kind: "action" | "link";
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                style: "danger" | "secondary" | "success" | "primary";
                url: string;
                disabled: boolean;
                keepCustomId: string;
            }[];
        } | {
            options: {
                label: string;
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                description: string;
            }[];
            type: "select";
            id: string;
            placeholder: string;
            disabled: boolean;
            keepCustomId: string;
            minValues: number;
            maxValues: number;
        })[];
        mentions: {
            roles: boolean;
            users: boolean;
            everyone: boolean;
        };
    }, {
        id: string;
        content?: string | undefined;
        embeds?: {
            id: string;
            title?: string | undefined;
            color?: string | undefined;
            timestamp?: "send" | "custom" | "none" | undefined;
            fields?: {
                id: string;
                value?: string | undefined;
                name?: string | undefined;
                inline?: boolean | undefined;
            }[] | undefined;
            description?: string | undefined;
            url?: string | undefined;
            authorName?: string | undefined;
            authorUrl?: string | undefined;
            authorIconUrl?: string | undefined;
            thumbnailUrl?: string | undefined;
            imageUrl?: string | undefined;
            footerText?: string | undefined;
            footerIconUrl?: string | undefined;
            timestampAt?: string | undefined;
        }[] | undefined;
        rows?: ({
            type: "buttons";
            id: string;
            buttons?: {
                id: string;
                label?: string | undefined;
                kind?: "action" | "link" | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                style?: "danger" | "secondary" | "success" | "primary" | undefined;
                url?: string | undefined;
                disabled?: boolean | undefined;
                keepCustomId?: string | undefined;
            }[] | undefined;
        } | {
            type: "select";
            id: string;
            options?: {
                id: string;
                label?: string | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                description?: string | undefined;
            }[] | undefined;
            placeholder?: string | undefined;
            disabled?: boolean | undefined;
            keepCustomId?: string | undefined;
            minValues?: number | undefined;
            maxValues?: number | undefined;
        })[] | undefined;
        mentions?: {
            roles?: boolean | undefined;
            users?: boolean | undefined;
            everyone?: boolean | undefined;
        } | undefined;
    }>, "many">>;
    /** Name/Profilbild nur beim Versand über einen Webhook (der Bot sendet immer als er selbst). */
    webhookProfile: z.ZodDefault<z.ZodObject<{
        username: z.ZodDefault<z.ZodString>;
        avatarUrl: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        username: string;
        avatarUrl: string;
    }, {
        username?: string | undefined;
        avatarUrl?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    messages: {
        id: string;
        content: string;
        embeds: {
            title: string;
            id: string;
            color: string;
            timestamp: "send" | "custom" | "none";
            fields: {
                value: string;
                id: string;
                name: string;
                inline: boolean;
            }[];
            description: string;
            url: string;
            authorName: string;
            authorUrl: string;
            authorIconUrl: string;
            thumbnailUrl: string;
            imageUrl: string;
            footerText: string;
            footerIconUrl: string;
            timestampAt: string;
        }[];
        rows: ({
            type: "buttons";
            id: string;
            buttons: {
                label: string;
                kind: "action" | "link";
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                style: "danger" | "secondary" | "success" | "primary";
                url: string;
                disabled: boolean;
                keepCustomId: string;
            }[];
        } | {
            options: {
                label: string;
                action: {
                    type: "reply";
                    text: string;
                } | {
                    type: "role";
                    roleId: string;
                    mode: "remove" | "add" | "toggle";
                };
                id: string;
                emoji: string;
                description: string;
            }[];
            type: "select";
            id: string;
            placeholder: string;
            disabled: boolean;
            keepCustomId: string;
            minValues: number;
            maxValues: number;
        })[];
        mentions: {
            roles: boolean;
            users: boolean;
            everyone: boolean;
        };
    }[];
    webhookProfile: {
        username: string;
        avatarUrl: string;
    };
}, {
    messages?: {
        id: string;
        content?: string | undefined;
        embeds?: {
            id: string;
            title?: string | undefined;
            color?: string | undefined;
            timestamp?: "send" | "custom" | "none" | undefined;
            fields?: {
                id: string;
                value?: string | undefined;
                name?: string | undefined;
                inline?: boolean | undefined;
            }[] | undefined;
            description?: string | undefined;
            url?: string | undefined;
            authorName?: string | undefined;
            authorUrl?: string | undefined;
            authorIconUrl?: string | undefined;
            thumbnailUrl?: string | undefined;
            imageUrl?: string | undefined;
            footerText?: string | undefined;
            footerIconUrl?: string | undefined;
            timestampAt?: string | undefined;
        }[] | undefined;
        rows?: ({
            type: "buttons";
            id: string;
            buttons?: {
                id: string;
                label?: string | undefined;
                kind?: "action" | "link" | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                style?: "danger" | "secondary" | "success" | "primary" | undefined;
                url?: string | undefined;
                disabled?: boolean | undefined;
                keepCustomId?: string | undefined;
            }[] | undefined;
        } | {
            type: "select";
            id: string;
            options?: {
                id: string;
                label?: string | undefined;
                action?: {
                    type: "reply";
                    text?: string | undefined;
                } | {
                    type: "role";
                    roleId?: string | undefined;
                    mode?: "remove" | "add" | "toggle" | undefined;
                } | undefined;
                emoji?: string | undefined;
                description?: string | undefined;
            }[] | undefined;
            placeholder?: string | undefined;
            disabled?: boolean | undefined;
            keepCustomId?: string | undefined;
            minValues?: number | undefined;
            maxValues?: number | undefined;
        })[] | undefined;
        mentions?: {
            roles?: boolean | undefined;
            users?: boolean | undefined;
            everyone?: boolean | undefined;
        } | undefined;
    }[] | undefined;
    webhookProfile?: {
        username?: string | undefined;
        avatarUrl?: string | undefined;
    } | undefined;
}>;
type MbDocumentData = z.infer<typeof mbDocumentDataSchema>;
/** Kurze, im Dokument eindeutige ID (für React-Keys und Zuordnung von Aktionen). */
declare const mbId: () => string;
declare const emptyMbEmbed: () => MbEmbed;
declare const emptyMbMessage: () => MbMessage;
declare const emptyMbDocument: () => MbDocumentData;
/** Kopie mit neuen IDs (Nachricht/Embed duplizieren). */
declare function cloneWithNewIds<T>(v: T): T;
interface MbIssue {
    level: 'error' | 'warning';
    message: string; /** z. B. „Nachricht 1 › Embed 2 › Feld 3“ */
    where: string; /** Pfad im Dokument (für Markierungen im Editor) */
    path: (string | number)[];
}
declare const isValidEmoji: (e: string) => boolean;
/** http(s)-URL, die Discord annimmt. */
declare function isHttpUrl(u: string): boolean;
/** Zeichen, die bei den 6000 Zeichen je Nachricht zählen (Titel, Beschreibung, Feldnamen/-werte, Fußzeile, Autor). */
declare const embedChars: (e: MbEmbed) => number;
interface MbValidateOptions {
    /** Versandweg: Webhooks (nicht vom Bot) dürfen nur Link-Buttons senden. */
    target?: 'bot' | 'webhook';
    /** Rollen-Aktionen erlaubt (eigenes Recht)? */
    allowRoleActions?: boolean;
    /** Bekannte Rollen des Servers (für Rollen-Aktionen); undefiniert = nicht prüfbar */
    roleIds?: readonly string[];
    /** custom_ids, die unverändert übernommen werden dürfen (nur beim Bearbeiten geladener Nachrichten); sonst keine. */
    keptCustomIds?: readonly string[];
}
declare function validateMbMessage(m: MbMessage, idx: number, o?: MbValidateOptions): MbIssue[];
declare function validateMbDocument(d: MbDocumentData, o?: MbValidateOptions): MbIssue[];
declare const hasErrors: (issues: MbIssue[]) => boolean;
/** Emoji im Format der Discord-API (Partial Emoji). */
declare function toPartialEmoji(e: string): {
    id?: string;
    name: string;
    animated?: boolean;
} | undefined;
/** Discord-JSON einer Nachricht (snake_case wie die REST-API). */
interface DiscordMessagePayload {
    content?: string;
    embeds: Record<string, unknown>[];
    components: {
        type: 1;
        components: Record<string, unknown>[];
    }[];
    allowed_mentions: {
        parse: ('users' | 'roles' | 'everyone')[];
    };
}
/**
 * Baut den Discord-Body. `customIdOf(componentId)` liefert die custom_id interaktiver Komponenten (`mb:<aktion>`);
 * ohne Zuordnung werden interaktive Komponenten weggelassen – es entsteht nie ein Button ohne Funktion.
 */
declare function toDiscordPayload(m: MbMessage, o?: {
    now?: Date;
    customIdOf?: (componentId: string) => string | undefined;
}): DiscordMessagePayload;
/** Kurzbeschreibung für Historie und Versandstatus („Text · 2 Embeds · 3 Buttons“). */
declare function mbSummary(m: MbMessage): string;
/** Interaktive Komponenten einer Nachricht (Button-ID bzw. Menü-ID → Aktion(en)), für die beim Versand Aktionen angelegt werden. */
type MbInteractive = {
    componentId: string;
    kind: 'button';
    action: MbAction;
} | {
    componentId: string;
    kind: 'select';
    options: Record<string, MbAction>;
};
declare function interactiveComponents(m: MbMessage): MbInteractive[];
/** Standard-Kategorien für Server, die noch keine Kategorien haben (bestehende Kategorien bleiben unverändert). */
declare const MB_DEFAULT_CATEGORIES: readonly ["Ankündigungen", "Dienstanweisungen", "Bewerbungen", "Tickets", "Ausbildung", "Informationen", "Berichte", "Sonstiges"];
/** Rechte des Bots im Kanal, die zum Senden gebraucht werden (meldet der Bot im Kanalverzeichnis). */
interface MbChannelBotPerms {
    view: boolean;
    send: boolean;
    embed: boolean;
    mentionEveryone?: boolean;
    sendInThreads?: boolean;
    createThreads?: boolean;
    history?: boolean;
}
/** Fehlende Bot-Rechte für eine Nachrichtengruppe (leer = alles da). */
declare function missingBotPerms(p: MbChannelBotPerms, d: MbDocumentData): string[];
declare function describeDiscordError(e: {
    status?: number;
    code?: number;
    message?: string;
}): string;

/**
 * JSON-Editor des Embed Builders: Nachrichten im echten Discord-Nachrichtenformat (wie die REST-API „Create Message“ /
 * „Execute Webhook“) anzeigen, bearbeiten, prüfen, importieren und exportieren.
 *
 * Format (Export):
 * ```json
 * { "messages": [ { "content": "…", "embeds": [ … ], "components": [ … ], "allowed_mentions": { "parse": ["users"] } } ],
 *   "webhook": { "username": "…", "avatar_url": "…" } }
 * ```
 * Beim Import werden zusätzlich angenommen: eine einzelne Discord-Nachricht, eine Liste von Nachrichten und das verbreitete
 * Format `{ "messages": [ { "data": { … } } ] }` (z. B. aus anderen Embed-Editoren).
 *
 * Interaktive Komponenten: Die custom_id ist im Export die interne Komponenten-ID. Discord kennt keine „Aktionen“ – beim
 * Zurückübernehmen bleibt die im grafischen Editor festgelegte Aktion erhalten, solange die custom_id gleich bleibt.
 * Neue interaktive Komponenten brauchen danach eine Aktion (die Prüfung meldet das), sonst wird nicht gesendet.
 */
interface JsonError {
    message: string;
    offset: number;
    line: number;
    column: number;
}
type JsonParseResult = {
    ok: true;
    value: unknown;
} | {
    ok: false;
    error: JsonError;
};
/** Zeile/Spalte (1-basiert) zu einer Zeichenposition. */
declare function lineCol(text: string, offset: number): {
    line: number;
    column: number;
};
/**
 * Strenger JSON-Parser (RFC 8259) mit genauer Fehlerposition und deutschen Meldungen. Unabhängig vom Browser, weil die
 * Meldungen von `JSON.parse` je nach Engine verschieden sind und nicht immer eine Position enthalten.
 */
declare function parseJsonWithPosition(text: string): JsonParseResult;
declare const messageIn: z.ZodObject<{
    content: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    embeds: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodObject<{
        title: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        color: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
        timestamp: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        author: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            name: z.ZodString;
            url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
            icon_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            url?: string | null | undefined;
            icon_url?: string | null | undefined;
        }, {
            name: string;
            url?: string | null | undefined;
            icon_url?: string | null | undefined;
        }>>>;
        footer: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            text: z.ZodString;
            icon_url: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        }, "strip", z.ZodTypeAny, {
            text: string;
            icon_url?: string | null | undefined;
        }, {
            text: string;
            icon_url?: string | null | undefined;
        }>>>;
        thumbnail: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            url: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            url: string;
        }, {
            url: string;
        }>>>;
        image: z.ZodOptional<z.ZodNullable<z.ZodObject<{
            url: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            url: string;
        }, {
            url: string;
        }>>>;
        fields: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            value: z.ZodString;
            inline: z.ZodOptional<z.ZodNullable<z.ZodBoolean>>;
        }, "strip", z.ZodTypeAny, {
            value: string;
            name: string;
            inline?: boolean | null | undefined;
        }, {
            value: string;
            name: string;
            inline?: boolean | null | undefined;
        }>, "many">>>;
    }, "strip", z.ZodTypeAny, {
        title?: string | null | undefined;
        color?: number | null | undefined;
        footer?: {
            text: string;
            icon_url?: string | null | undefined;
        } | null | undefined;
        timestamp?: string | null | undefined;
        image?: {
            url: string;
        } | null | undefined;
        fields?: {
            value: string;
            name: string;
            inline?: boolean | null | undefined;
        }[] | null | undefined;
        author?: {
            name: string;
            url?: string | null | undefined;
            icon_url?: string | null | undefined;
        } | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
        thumbnail?: {
            url: string;
        } | null | undefined;
    }, {
        title?: string | null | undefined;
        color?: number | null | undefined;
        footer?: {
            text: string;
            icon_url?: string | null | undefined;
        } | null | undefined;
        timestamp?: string | null | undefined;
        image?: {
            url: string;
        } | null | undefined;
        fields?: {
            value: string;
            name: string;
            inline?: boolean | null | undefined;
        }[] | null | undefined;
        author?: {
            name: string;
            url?: string | null | undefined;
            icon_url?: string | null | undefined;
        } | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
        thumbnail?: {
            url: string;
        } | null | undefined;
    }>, "many">>>;
    components: z.ZodOptional<z.ZodNullable<z.ZodArray<z.ZodObject<{
        type: z.ZodLiteral<1>;
        components: z.ZodArray<z.ZodUnknown, "many">;
    }, "strip", z.ZodTypeAny, {
        type: 1;
        components: unknown[];
    }, {
        type: 1;
        components: unknown[];
    }>, "many">>>;
    allowed_mentions: z.ZodOptional<z.ZodNullable<z.ZodObject<{
        parse: z.ZodOptional<z.ZodArray<z.ZodEnum<["users", "roles", "everyone"]>, "many">>;
    }, "strip", z.ZodTypeAny, {
        parse?: ("roles" | "users" | "everyone")[] | undefined;
    }, {
        parse?: ("roles" | "users" | "everyone")[] | undefined;
    }>>>;
}, "strip", z.ZodTypeAny, {
    content?: string | null | undefined;
    embeds?: {
        title?: string | null | undefined;
        color?: number | null | undefined;
        footer?: {
            text: string;
            icon_url?: string | null | undefined;
        } | null | undefined;
        timestamp?: string | null | undefined;
        image?: {
            url: string;
        } | null | undefined;
        fields?: {
            value: string;
            name: string;
            inline?: boolean | null | undefined;
        }[] | null | undefined;
        author?: {
            name: string;
            url?: string | null | undefined;
            icon_url?: string | null | undefined;
        } | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
        thumbnail?: {
            url: string;
        } | null | undefined;
    }[] | null | undefined;
    components?: {
        type: 1;
        components: unknown[];
    }[] | null | undefined;
    allowed_mentions?: {
        parse?: ("roles" | "users" | "everyone")[] | undefined;
    } | null | undefined;
}, {
    content?: string | null | undefined;
    embeds?: {
        title?: string | null | undefined;
        color?: number | null | undefined;
        footer?: {
            text: string;
            icon_url?: string | null | undefined;
        } | null | undefined;
        timestamp?: string | null | undefined;
        image?: {
            url: string;
        } | null | undefined;
        fields?: {
            value: string;
            name: string;
            inline?: boolean | null | undefined;
        }[] | null | undefined;
        author?: {
            name: string;
            url?: string | null | undefined;
            icon_url?: string | null | undefined;
        } | null | undefined;
        description?: string | null | undefined;
        url?: string | null | undefined;
        thumbnail?: {
            url: string;
        } | null | undefined;
    }[] | null | undefined;
    components?: {
        type: 1;
        components: unknown[];
    }[] | null | undefined;
    allowed_mentions?: {
        parse?: ("roles" | "users" | "everyone")[] | undefined;
    } | null | undefined;
}>;
type DiscordMessageJson = z.infer<typeof messageIn>;
interface MbJsonIssue {
    message: string; /** z. B. `messages[0].embeds[1].color` */
    path: string;
}
type MbJsonResult = {
    ok: true;
    data: MbDocumentData;
    notes: string[];
} | {
    ok: false;
    error: MbJsonIssue & Partial<JsonError>;
};
interface FromJsonOptions {
    /** bisheriger Stand: Aktionen interaktiver Komponenten mit gleicher custom_id bleiben erhalten */
    previous?: MbDocumentData;
    /** Zeitpunkt, mit dem „Zeitpunkt des Sendens“ exportiert wurde – gleicher Wert wird wieder zu „beim Senden“ */
    sendNow?: Date;
    /**
     * Was mit unbekannten custom_ids passiert: `action` = neue Aktions-Komponente (Aktion muss festgelegt werden),
     * `keep` = custom_id unverändert übernehmen (nur beim Bearbeiten aus Discord geladener Nachrichten).
     */
    foreignCustomIds?: 'action' | 'keep';
}
/** Bereits geparstes JSON (Discord-Format) → Inhalt des Editors. */
declare function mbFromDiscordJson(value: unknown, o?: FromJsonOptions): MbJsonResult;
/** JSON-Text → Inhalt des Editors (mit Zeile/Spalte bei Syntaxfehlern). */
declare function mbParseJsonText(text: string, o?: FromJsonOptions): MbJsonResult;
/** Inhalt des Editors → Discord-Format (custom_id = interne Komponenten-ID). */
declare function mbToDiscordJson(d: MbDocumentData, now?: Date): {
    webhook?: {
        avatar_url?: string | undefined;
        username?: string | undefined;
    } | undefined;
    messages: {
        embeds: Record<string, unknown>[];
        components: {
            type: 1;
            components: Record<string, unknown>[];
        }[];
        allowed_mentions: {
            parse: ("users" | "roles" | "everyone")[];
        };
        content?: string | undefined;
    }[];
};
declare const mbToDiscordJsonText: (d: MbDocumentData, now?: Date) => string;
/** custom_ids aller interaktiven Komponenten einer Discord-Nachricht (für erlaubte übernommene custom_ids beim Bearbeiten). */
declare function customIdsOf(components: unknown): string[];
declare const MB_TEMPLATE_EXPORT_FORMAT = "enpol-embed-builder-templates";
declare const mbTemplateExportSchema: z.ZodObject<{
    format: z.ZodLiteral<"enpol-embed-builder-templates">;
    version: z.ZodLiteral<1>;
    templates: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        category: z.ZodDefault<z.ZodNullable<z.ZodString>>;
        data: z.ZodObject<{
            messages: z.ZodDefault<z.ZodArray<z.ZodObject<{
                id: z.ZodString;
                content: z.ZodDefault<z.ZodString>;
                embeds: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    id: z.ZodString;
                    title: z.ZodDefault<z.ZodString>;
                    url: z.ZodDefault<z.ZodString>;
                    description: z.ZodDefault<z.ZodString>;
                    color: z.ZodDefault<z.ZodString>;
                    authorName: z.ZodDefault<z.ZodString>;
                    authorUrl: z.ZodDefault<z.ZodString>;
                    authorIconUrl: z.ZodDefault<z.ZodString>;
                    thumbnailUrl: z.ZodDefault<z.ZodString>;
                    imageUrl: z.ZodDefault<z.ZodString>;
                    footerText: z.ZodDefault<z.ZodString>;
                    footerIconUrl: z.ZodDefault<z.ZodString>;
                    timestamp: z.ZodDefault<z.ZodEnum<["none", "send", "custom"]>>;
                    timestampAt: z.ZodDefault<z.ZodString>;
                    fields: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        id: z.ZodString;
                        name: z.ZodDefault<z.ZodString>;
                        value: z.ZodDefault<z.ZodString>;
                        inline: z.ZodDefault<z.ZodBoolean>;
                    }, "strip", z.ZodTypeAny, {
                        value: string;
                        id: string;
                        name: string;
                        inline: boolean;
                    }, {
                        id: string;
                        value?: string | undefined;
                        name?: string | undefined;
                        inline?: boolean | undefined;
                    }>, "many">>;
                }, "strip", z.ZodTypeAny, {
                    title: string;
                    id: string;
                    color: string;
                    timestamp: "send" | "custom" | "none";
                    fields: {
                        value: string;
                        id: string;
                        name: string;
                        inline: boolean;
                    }[];
                    description: string;
                    url: string;
                    authorName: string;
                    authorUrl: string;
                    authorIconUrl: string;
                    thumbnailUrl: string;
                    imageUrl: string;
                    footerText: string;
                    footerIconUrl: string;
                    timestampAt: string;
                }, {
                    id: string;
                    title?: string | undefined;
                    color?: string | undefined;
                    timestamp?: "send" | "custom" | "none" | undefined;
                    fields?: {
                        id: string;
                        value?: string | undefined;
                        name?: string | undefined;
                        inline?: boolean | undefined;
                    }[] | undefined;
                    description?: string | undefined;
                    url?: string | undefined;
                    authorName?: string | undefined;
                    authorUrl?: string | undefined;
                    authorIconUrl?: string | undefined;
                    thumbnailUrl?: string | undefined;
                    imageUrl?: string | undefined;
                    footerText?: string | undefined;
                    footerIconUrl?: string | undefined;
                    timestampAt?: string | undefined;
                }>, "many">>;
                rows: z.ZodDefault<z.ZodArray<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                    id: z.ZodString;
                    type: z.ZodLiteral<"buttons">;
                    buttons: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        id: z.ZodString;
                        kind: z.ZodDefault<z.ZodEnum<["link", "action"]>>;
                        label: z.ZodDefault<z.ZodString>;
                        emoji: z.ZodDefault<z.ZodString>;
                        style: z.ZodDefault<z.ZodEnum<["primary", "secondary", "success", "danger"]>>;
                        url: z.ZodDefault<z.ZodString>;
                        disabled: z.ZodDefault<z.ZodBoolean>;
                        action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                            type: z.ZodLiteral<"reply">;
                            text: z.ZodDefault<z.ZodString>;
                        }, "strip", z.ZodTypeAny, {
                            type: "reply";
                            text: string;
                        }, {
                            type: "reply";
                            text?: string | undefined;
                        }>, z.ZodObject<{
                            type: z.ZodLiteral<"role">;
                            roleId: z.ZodDefault<z.ZodString>;
                            mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
                        }, "strip", z.ZodTypeAny, {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        }, {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        }>]>>;
                        keepCustomId: z.ZodDefault<z.ZodString>;
                    }, "strip", z.ZodTypeAny, {
                        label: string;
                        kind: "action" | "link";
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        style: "danger" | "secondary" | "success" | "primary";
                        url: string;
                        disabled: boolean;
                        keepCustomId: string;
                    }, {
                        id: string;
                        label?: string | undefined;
                        kind?: "action" | "link" | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        style?: "danger" | "secondary" | "success" | "primary" | undefined;
                        url?: string | undefined;
                        disabled?: boolean | undefined;
                        keepCustomId?: string | undefined;
                    }>, "many">>;
                }, "strip", z.ZodTypeAny, {
                    type: "buttons";
                    id: string;
                    buttons: {
                        label: string;
                        kind: "action" | "link";
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        style: "danger" | "secondary" | "success" | "primary";
                        url: string;
                        disabled: boolean;
                        keepCustomId: string;
                    }[];
                }, {
                    type: "buttons";
                    id: string;
                    buttons?: {
                        id: string;
                        label?: string | undefined;
                        kind?: "action" | "link" | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        style?: "danger" | "secondary" | "success" | "primary" | undefined;
                        url?: string | undefined;
                        disabled?: boolean | undefined;
                        keepCustomId?: string | undefined;
                    }[] | undefined;
                }>, z.ZodObject<{
                    id: z.ZodString;
                    type: z.ZodLiteral<"select">;
                    placeholder: z.ZodDefault<z.ZodString>;
                    disabled: z.ZodDefault<z.ZodBoolean>;
                    options: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        id: z.ZodString;
                        label: z.ZodDefault<z.ZodString>;
                        description: z.ZodDefault<z.ZodString>;
                        emoji: z.ZodDefault<z.ZodString>;
                        action: z.ZodDefault<z.ZodDiscriminatedUnion<"type", [z.ZodObject<{
                            type: z.ZodLiteral<"reply">;
                            text: z.ZodDefault<z.ZodString>;
                        }, "strip", z.ZodTypeAny, {
                            type: "reply";
                            text: string;
                        }, {
                            type: "reply";
                            text?: string | undefined;
                        }>, z.ZodObject<{
                            type: z.ZodLiteral<"role">;
                            roleId: z.ZodDefault<z.ZodString>;
                            mode: z.ZodDefault<z.ZodEnum<["toggle", "add", "remove"]>>;
                        }, "strip", z.ZodTypeAny, {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        }, {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        }>]>>;
                    }, "strip", z.ZodTypeAny, {
                        label: string;
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        description: string;
                    }, {
                        id: string;
                        label?: string | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        description?: string | undefined;
                    }>, "many">>;
                    minValues: z.ZodDefault<z.ZodNumber>;
                    maxValues: z.ZodDefault<z.ZodNumber>;
                    keepCustomId: z.ZodDefault<z.ZodString>;
                }, "strip", z.ZodTypeAny, {
                    options: {
                        label: string;
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        description: string;
                    }[];
                    type: "select";
                    id: string;
                    placeholder: string;
                    disabled: boolean;
                    keepCustomId: string;
                    minValues: number;
                    maxValues: number;
                }, {
                    type: "select";
                    id: string;
                    options?: {
                        id: string;
                        label?: string | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        description?: string | undefined;
                    }[] | undefined;
                    placeholder?: string | undefined;
                    disabled?: boolean | undefined;
                    keepCustomId?: string | undefined;
                    minValues?: number | undefined;
                    maxValues?: number | undefined;
                }>]>, "many">>;
                mentions: z.ZodDefault<z.ZodObject<{
                    users: z.ZodDefault<z.ZodBoolean>;
                    roles: z.ZodDefault<z.ZodBoolean>;
                    everyone: z.ZodDefault<z.ZodBoolean>;
                }, "strip", z.ZodTypeAny, {
                    roles: boolean;
                    users: boolean;
                    everyone: boolean;
                }, {
                    roles?: boolean | undefined;
                    users?: boolean | undefined;
                    everyone?: boolean | undefined;
                }>>;
            }, "strip", z.ZodTypeAny, {
                id: string;
                content: string;
                embeds: {
                    title: string;
                    id: string;
                    color: string;
                    timestamp: "send" | "custom" | "none";
                    fields: {
                        value: string;
                        id: string;
                        name: string;
                        inline: boolean;
                    }[];
                    description: string;
                    url: string;
                    authorName: string;
                    authorUrl: string;
                    authorIconUrl: string;
                    thumbnailUrl: string;
                    imageUrl: string;
                    footerText: string;
                    footerIconUrl: string;
                    timestampAt: string;
                }[];
                rows: ({
                    type: "buttons";
                    id: string;
                    buttons: {
                        label: string;
                        kind: "action" | "link";
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        style: "danger" | "secondary" | "success" | "primary";
                        url: string;
                        disabled: boolean;
                        keepCustomId: string;
                    }[];
                } | {
                    options: {
                        label: string;
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        description: string;
                    }[];
                    type: "select";
                    id: string;
                    placeholder: string;
                    disabled: boolean;
                    keepCustomId: string;
                    minValues: number;
                    maxValues: number;
                })[];
                mentions: {
                    roles: boolean;
                    users: boolean;
                    everyone: boolean;
                };
            }, {
                id: string;
                content?: string | undefined;
                embeds?: {
                    id: string;
                    title?: string | undefined;
                    color?: string | undefined;
                    timestamp?: "send" | "custom" | "none" | undefined;
                    fields?: {
                        id: string;
                        value?: string | undefined;
                        name?: string | undefined;
                        inline?: boolean | undefined;
                    }[] | undefined;
                    description?: string | undefined;
                    url?: string | undefined;
                    authorName?: string | undefined;
                    authorUrl?: string | undefined;
                    authorIconUrl?: string | undefined;
                    thumbnailUrl?: string | undefined;
                    imageUrl?: string | undefined;
                    footerText?: string | undefined;
                    footerIconUrl?: string | undefined;
                    timestampAt?: string | undefined;
                }[] | undefined;
                rows?: ({
                    type: "buttons";
                    id: string;
                    buttons?: {
                        id: string;
                        label?: string | undefined;
                        kind?: "action" | "link" | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        style?: "danger" | "secondary" | "success" | "primary" | undefined;
                        url?: string | undefined;
                        disabled?: boolean | undefined;
                        keepCustomId?: string | undefined;
                    }[] | undefined;
                } | {
                    type: "select";
                    id: string;
                    options?: {
                        id: string;
                        label?: string | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        description?: string | undefined;
                    }[] | undefined;
                    placeholder?: string | undefined;
                    disabled?: boolean | undefined;
                    keepCustomId?: string | undefined;
                    minValues?: number | undefined;
                    maxValues?: number | undefined;
                })[] | undefined;
                mentions?: {
                    roles?: boolean | undefined;
                    users?: boolean | undefined;
                    everyone?: boolean | undefined;
                } | undefined;
            }>, "many">>;
            webhookProfile: z.ZodDefault<z.ZodObject<{
                username: z.ZodDefault<z.ZodString>;
                avatarUrl: z.ZodDefault<z.ZodString>;
            }, "strip", z.ZodTypeAny, {
                username: string;
                avatarUrl: string;
            }, {
                username?: string | undefined;
                avatarUrl?: string | undefined;
            }>>;
        }, "strip", z.ZodTypeAny, {
            messages: {
                id: string;
                content: string;
                embeds: {
                    title: string;
                    id: string;
                    color: string;
                    timestamp: "send" | "custom" | "none";
                    fields: {
                        value: string;
                        id: string;
                        name: string;
                        inline: boolean;
                    }[];
                    description: string;
                    url: string;
                    authorName: string;
                    authorUrl: string;
                    authorIconUrl: string;
                    thumbnailUrl: string;
                    imageUrl: string;
                    footerText: string;
                    footerIconUrl: string;
                    timestampAt: string;
                }[];
                rows: ({
                    type: "buttons";
                    id: string;
                    buttons: {
                        label: string;
                        kind: "action" | "link";
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        style: "danger" | "secondary" | "success" | "primary";
                        url: string;
                        disabled: boolean;
                        keepCustomId: string;
                    }[];
                } | {
                    options: {
                        label: string;
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        description: string;
                    }[];
                    type: "select";
                    id: string;
                    placeholder: string;
                    disabled: boolean;
                    keepCustomId: string;
                    minValues: number;
                    maxValues: number;
                })[];
                mentions: {
                    roles: boolean;
                    users: boolean;
                    everyone: boolean;
                };
            }[];
            webhookProfile: {
                username: string;
                avatarUrl: string;
            };
        }, {
            messages?: {
                id: string;
                content?: string | undefined;
                embeds?: {
                    id: string;
                    title?: string | undefined;
                    color?: string | undefined;
                    timestamp?: "send" | "custom" | "none" | undefined;
                    fields?: {
                        id: string;
                        value?: string | undefined;
                        name?: string | undefined;
                        inline?: boolean | undefined;
                    }[] | undefined;
                    description?: string | undefined;
                    url?: string | undefined;
                    authorName?: string | undefined;
                    authorUrl?: string | undefined;
                    authorIconUrl?: string | undefined;
                    thumbnailUrl?: string | undefined;
                    imageUrl?: string | undefined;
                    footerText?: string | undefined;
                    footerIconUrl?: string | undefined;
                    timestampAt?: string | undefined;
                }[] | undefined;
                rows?: ({
                    type: "buttons";
                    id: string;
                    buttons?: {
                        id: string;
                        label?: string | undefined;
                        kind?: "action" | "link" | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        style?: "danger" | "secondary" | "success" | "primary" | undefined;
                        url?: string | undefined;
                        disabled?: boolean | undefined;
                        keepCustomId?: string | undefined;
                    }[] | undefined;
                } | {
                    type: "select";
                    id: string;
                    options?: {
                        id: string;
                        label?: string | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        description?: string | undefined;
                    }[] | undefined;
                    placeholder?: string | undefined;
                    disabled?: boolean | undefined;
                    keepCustomId?: string | undefined;
                    minValues?: number | undefined;
                    maxValues?: number | undefined;
                })[] | undefined;
                mentions?: {
                    roles?: boolean | undefined;
                    users?: boolean | undefined;
                    everyone?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            webhookProfile?: {
                username?: string | undefined;
                avatarUrl?: string | undefined;
            } | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        category: string | null;
        name: string;
        data: {
            messages: {
                id: string;
                content: string;
                embeds: {
                    title: string;
                    id: string;
                    color: string;
                    timestamp: "send" | "custom" | "none";
                    fields: {
                        value: string;
                        id: string;
                        name: string;
                        inline: boolean;
                    }[];
                    description: string;
                    url: string;
                    authorName: string;
                    authorUrl: string;
                    authorIconUrl: string;
                    thumbnailUrl: string;
                    imageUrl: string;
                    footerText: string;
                    footerIconUrl: string;
                    timestampAt: string;
                }[];
                rows: ({
                    type: "buttons";
                    id: string;
                    buttons: {
                        label: string;
                        kind: "action" | "link";
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        style: "danger" | "secondary" | "success" | "primary";
                        url: string;
                        disabled: boolean;
                        keepCustomId: string;
                    }[];
                } | {
                    options: {
                        label: string;
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        description: string;
                    }[];
                    type: "select";
                    id: string;
                    placeholder: string;
                    disabled: boolean;
                    keepCustomId: string;
                    minValues: number;
                    maxValues: number;
                })[];
                mentions: {
                    roles: boolean;
                    users: boolean;
                    everyone: boolean;
                };
            }[];
            webhookProfile: {
                username: string;
                avatarUrl: string;
            };
        };
    }, {
        name: string;
        data: {
            messages?: {
                id: string;
                content?: string | undefined;
                embeds?: {
                    id: string;
                    title?: string | undefined;
                    color?: string | undefined;
                    timestamp?: "send" | "custom" | "none" | undefined;
                    fields?: {
                        id: string;
                        value?: string | undefined;
                        name?: string | undefined;
                        inline?: boolean | undefined;
                    }[] | undefined;
                    description?: string | undefined;
                    url?: string | undefined;
                    authorName?: string | undefined;
                    authorUrl?: string | undefined;
                    authorIconUrl?: string | undefined;
                    thumbnailUrl?: string | undefined;
                    imageUrl?: string | undefined;
                    footerText?: string | undefined;
                    footerIconUrl?: string | undefined;
                    timestampAt?: string | undefined;
                }[] | undefined;
                rows?: ({
                    type: "buttons";
                    id: string;
                    buttons?: {
                        id: string;
                        label?: string | undefined;
                        kind?: "action" | "link" | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        style?: "danger" | "secondary" | "success" | "primary" | undefined;
                        url?: string | undefined;
                        disabled?: boolean | undefined;
                        keepCustomId?: string | undefined;
                    }[] | undefined;
                } | {
                    type: "select";
                    id: string;
                    options?: {
                        id: string;
                        label?: string | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        description?: string | undefined;
                    }[] | undefined;
                    placeholder?: string | undefined;
                    disabled?: boolean | undefined;
                    keepCustomId?: string | undefined;
                    minValues?: number | undefined;
                    maxValues?: number | undefined;
                })[] | undefined;
                mentions?: {
                    roles?: boolean | undefined;
                    users?: boolean | undefined;
                    everyone?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            webhookProfile?: {
                username?: string | undefined;
                avatarUrl?: string | undefined;
            } | undefined;
        };
        category?: string | null | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    format: "enpol-embed-builder-templates";
    version: 1;
    templates: {
        category: string | null;
        name: string;
        data: {
            messages: {
                id: string;
                content: string;
                embeds: {
                    title: string;
                    id: string;
                    color: string;
                    timestamp: "send" | "custom" | "none";
                    fields: {
                        value: string;
                        id: string;
                        name: string;
                        inline: boolean;
                    }[];
                    description: string;
                    url: string;
                    authorName: string;
                    authorUrl: string;
                    authorIconUrl: string;
                    thumbnailUrl: string;
                    imageUrl: string;
                    footerText: string;
                    footerIconUrl: string;
                    timestampAt: string;
                }[];
                rows: ({
                    type: "buttons";
                    id: string;
                    buttons: {
                        label: string;
                        kind: "action" | "link";
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        style: "danger" | "secondary" | "success" | "primary";
                        url: string;
                        disabled: boolean;
                        keepCustomId: string;
                    }[];
                } | {
                    options: {
                        label: string;
                        action: {
                            type: "reply";
                            text: string;
                        } | {
                            type: "role";
                            roleId: string;
                            mode: "remove" | "add" | "toggle";
                        };
                        id: string;
                        emoji: string;
                        description: string;
                    }[];
                    type: "select";
                    id: string;
                    placeholder: string;
                    disabled: boolean;
                    keepCustomId: string;
                    minValues: number;
                    maxValues: number;
                })[];
                mentions: {
                    roles: boolean;
                    users: boolean;
                    everyone: boolean;
                };
            }[];
            webhookProfile: {
                username: string;
                avatarUrl: string;
            };
        };
    }[];
}, {
    format: "enpol-embed-builder-templates";
    version: 1;
    templates: {
        name: string;
        data: {
            messages?: {
                id: string;
                content?: string | undefined;
                embeds?: {
                    id: string;
                    title?: string | undefined;
                    color?: string | undefined;
                    timestamp?: "send" | "custom" | "none" | undefined;
                    fields?: {
                        id: string;
                        value?: string | undefined;
                        name?: string | undefined;
                        inline?: boolean | undefined;
                    }[] | undefined;
                    description?: string | undefined;
                    url?: string | undefined;
                    authorName?: string | undefined;
                    authorUrl?: string | undefined;
                    authorIconUrl?: string | undefined;
                    thumbnailUrl?: string | undefined;
                    imageUrl?: string | undefined;
                    footerText?: string | undefined;
                    footerIconUrl?: string | undefined;
                    timestampAt?: string | undefined;
                }[] | undefined;
                rows?: ({
                    type: "buttons";
                    id: string;
                    buttons?: {
                        id: string;
                        label?: string | undefined;
                        kind?: "action" | "link" | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        style?: "danger" | "secondary" | "success" | "primary" | undefined;
                        url?: string | undefined;
                        disabled?: boolean | undefined;
                        keepCustomId?: string | undefined;
                    }[] | undefined;
                } | {
                    type: "select";
                    id: string;
                    options?: {
                        id: string;
                        label?: string | undefined;
                        action?: {
                            type: "reply";
                            text?: string | undefined;
                        } | {
                            type: "role";
                            roleId?: string | undefined;
                            mode?: "remove" | "add" | "toggle" | undefined;
                        } | undefined;
                        emoji?: string | undefined;
                        description?: string | undefined;
                    }[] | undefined;
                    placeholder?: string | undefined;
                    disabled?: boolean | undefined;
                    keepCustomId?: string | undefined;
                    minValues?: number | undefined;
                    maxValues?: number | undefined;
                })[] | undefined;
                mentions?: {
                    roles?: boolean | undefined;
                    users?: boolean | undefined;
                    everyone?: boolean | undefined;
                } | undefined;
            }[] | undefined;
            webhookProfile?: {
                username?: string | undefined;
                avatarUrl?: string | undefined;
            } | undefined;
        };
        category?: string | null | undefined;
    }[];
}>;
type MbTemplateExport = z.infer<typeof mbTemplateExportSchema>;

/**
 * Neutrale Beispielvorlagen für EN | POLIZEI. Werden nur ergänzt: Eine Vorlage mit demselben Namen (auch archiviert)
 * wird nie überschrieben oder doppelt angelegt.
 */
interface MbExampleTemplate {
    name: string;
    category: string;
    data: MbDocumentData;
}
declare const MB_EXAMPLE_TEMPLATES: MbExampleTemplate[];

/**
 * Funk-Whitelist (externer Funkdienst): Status, Regeln für den Discord-Rollenabgleich und CSV-Hilfen.
 * Reine Funktionen – Backend (maßgeblich) und Dashboard (Anzeige) nutzen dieselben Regeln.
 */
declare const RADIO_GRANT_STATUSES: readonly ["PENDING", "ACTIVE", "DISABLED", "SUSPENDED", "EXPIRED", "REVOKED"];
type RadioGrantStatus = (typeof RADIO_GRANT_STATUSES)[number];
declare const RADIO_GRANT_STATUS_LABEL: Record<RadioGrantStatus, string>;
declare const RADIO_GRANT_SOURCES: readonly ["MANUAL", "ROLE", "REQUEST", "LEGACY"];
type RadioGrantSource = (typeof RADIO_GRANT_SOURCES)[number];
declare const RADIO_GRANT_SOURCE_LABEL: Record<RadioGrantSource, string>;
interface RadioGrantState {
    status: string;
    expiresAt: Date | string | null;
    suspendedUntil?: Date | string | null;
    statusBeforeSuspend?: string | null;
}
/** Tatsächlicher Status zum Zeitpunkt `now` (abgelaufene Freigaben bzw. abgelaufene Sperren, bevor die Hintergrundaufgabe sie speichert). */
declare function effectiveRadioStatus(g: RadioGrantState, now?: Date): RadioGrantStatus;
/** Darf das Mitglied den Funkdienst nutzen? Nur eine aktive, nicht abgelaufene, nicht gesperrte Freigabe. */
declare const isRadioAuthorized: (g: RadioGrantState | null | undefined, now?: Date) => boolean;
interface RadioRoleRules {
    enabled: boolean;
    /**
     * Nur über die Discord-Rolle: Wer eine berechtigende Rolle hat, ist freigegeben – wer sie nicht hat, nicht (auch manuelle Freigaben
     * werden entzogen). Manuelles Freischalten, Anträge und Import sind dann aus. Nur Sperren wirken zusätzlich.
     */
    roleOnly?: boolean;
    /** Rollen, die eine Funkberechtigung geben (eine genügt). */
    grantRoleIds: string[];
    /** Rollen, von denen mindestens eine nötig ist, um eine Freigabe zu behalten. Leer = die Rollen aus grantRoleIds. */
    requiredRoleIds: string[];
    /** Rolle erhalten: Freigabe sofort aktiv, als „ausstehend“ zur Prüfung oder nichts tun. */
    onRoleGain: 'ACTIVATE' | 'PENDING' | 'NONE';
    /** Rolle verloren – über die Rolle entstandene Freigaben: entziehen (archivieren), deaktivieren oder nichts tun. */
    onRoleLoss: 'REVOKE' | 'DISABLE' | 'NONE';
    /** Rolle verloren – manuell/per Antrag erteilte Freigaben: behalten (Standard), deaktivieren oder entziehen. */
    manualOnRoleLoss: 'KEEP' | 'DISABLE' | 'REVOKE';
}
declare const DEFAULT_RADIO_ROLE_RULES: RadioRoleRules;
/** Ist „nur über Discord-Rolle“ wirksam (eingeschaltet und mindestens eine berechtigende Rolle gewählt)? */
declare const isRadioRoleOnly: (rules: RadioRoleRules) => boolean;
interface RoleSyncGrant {
    status: string;
    source: string;
    roleRevoked: boolean;
    archived: boolean;
    expiresAt: Date | string | null;
    suspendedUntil?: Date | string | null;
    statusBeforeSuspend?: string | null;
}
type RoleSyncAction = {
    kind: 'none';
    why: string;
} | {
    kind: 'create';
    status: 'ACTIVE' | 'PENDING';
} | {
    kind: 'reactivate';
    status: 'ACTIVE' | 'PENDING';
} | {
    kind: 'disable';
} | {
    kind: 'revoke';
};
/**
 * Was der Rollenabgleich für ein Mitglied tun soll. `roleIds = null`: Mitglied ist nicht (mehr) auf dem Server.
 * Regeln: Sperren werden nie durch Rollen aufgehoben; manuell entzogene oder deaktivierte Freigaben werden nie automatisch
 * wieder aktiv (nur solche, die der Abgleich selbst entzogen hat); manuelle Freigaben folgen `manualOnRoleLoss`.
 */
declare function radioRoleSyncAction(rules: RadioRoleRules, roleIds: readonly string[] | null, grant: RoleSyncGrant | null, now?: Date): RoleSyncAction;
declare const RADIO_CSV_COLUMNS: readonly ["discord_id", "discord_name", "external_name", "status", "rank", "department", "expires_at", "reason"];
/** Eine CSV-Zelle (Komma-getrennt, RFC 4180), mit Schutz vor Formel-Injektion in Tabellenprogrammen. */
declare function csvCell(v: unknown): string;
/** Einfacher CSV-Leser (Komma oder Semikolon, Anführungszeichen, Zeilenumbrüche in Feldern). Erste Zeile = Spaltennamen. */
declare function parseCsv(text: string): {
    header: string[];
    rows: {
        line: number;
        cells: Record<string, string>;
    }[];
};

/**
 * Discord-Panels der Bewerbungen – vom Dashboard (Senden/Aktualisieren) und vom Bot gleich gebaut.
 * Einheiten mit `panel: 'apply'` stehen im Bewerbungs-Panel neben der Polizei-Bewerbung, alle anderen im Qualifikations-Panel.
 */
/** Schlüssel der Polizei-Bewerbung im Auswahlmenü bzw. am Button (`quali:pick:@polizei`). */
declare const POLICE_APPLICATION_KEY = "@polizei";
type ApplicationPanelKind = 'quali' | 'apply';
interface PanelUnit {
    key: string;
    name: string;
    description: string;
    enabled?: boolean;
    panel?: ApplicationPanelKind;
}
interface ApplicationPanelConfig {
    title: string;
    intro: string;
    units: PanelUnit[];
    police?: {
        title: string;
        description: string;
        name?: string;
        enabled?: boolean;
    };
}
interface ApplicationPanelParts {
    title: string;
    description?: string;
    button?: {
        id: string;
        label: string;
        emoji: string;
        style: 'primary';
    };
    select?: {
        id: string;
        placeholder: string;
        options: {
            label: string;
            value: string;
            description?: string;
        }[];
    };
}
declare const panelUnits: (units: PanelUnit[], kind: ApplicationPanelKind) => PanelUnit[];
/** Qualifikations-Panel: Einleitung, Beschreibung je Einheit und Auswahlmenü. */
declare function qualiPanelParts(cfg: ApplicationPanelConfig): ApplicationPanelParts;
/** Bewerbungs-Panel: nur Polizei → Button „Jetzt bewerben“; mit weiteren Bewerbungsarten → Auswahlmenü (Polizei zuerst). */
declare function applyPanelParts(cfg: ApplicationPanelConfig): ApplicationPanelParts;

/**
 * KI-Checker für Bewerbungen: schätzt anhand typischer Merkmale, ob Antworten mit ChatGPT & Co. geschrieben
 * (oder hineinkopiert) wurden. Läuft ohne externen Dienst – gleiche Einschätzung im Dashboard und im Discord-Embed.
 * Ergebnis ist nur ein Hinweis, kein Beweis: auch Menschen schreiben ausformuliert.
 */
type AiCheckLevel = 'LOW' | 'MEDIUM' | 'HIGH';
interface AiCheckAnswer {
    question?: string;
    answer: string;
}
interface AiCheckResult {
    /** 0–100, je höher, desto wahrscheinlicher KI-Text */
    score: number;
    level: AiCheckLevel;
    /** Begründungen, wichtigste zuerst */
    reasons: string[];
    /** Indizes der Antworten mit Auffälligkeiten */
    flagged: number[];
}
declare const AI_CHECK_LEVEL_LABEL: Record<AiCheckLevel, string>;
declare const AI_CHECK_HINT = "Nur ein Hinweis, kein Beweis \u2013 im Zweifel im Gespr\u00E4ch nachfragen.";
/** Prüft alle Antworten einer Bewerbung. `durationSec` = Zeit zum Ausfüllen (Discord-Chat / Webformular), wenn bekannt. */
declare function aiCheck(answers: AiCheckAnswer[], durationSec?: number | null): AiCheckResult;

/**
 * Ticket-System (Erweiterung): dauerhafte Ticket-IDs, Formular-Prüfung (Discord-Formular und Dashboard-Vorschau nutzen
 * dieselbe Funktion), Aufteilung in Discord-Formulare, Statusübergänge und SLA-Berechnung. Keine Abhängigkeiten zu Discord/DB.
 */

declare const DEFAULT_TICKET_REF_PREFIX = "EMD";
/** Dauerhafte, lesbare Ticket-ID aus der fortlaufenden Nummer, z. B. `EMD-000123` (Nummern werden nie wiederverwendet). */
declare const ticketRef: (n: number, prefix?: string, digits?: number) => string;
/** `EMD-000123`, `#123` oder `123` → 123; alles andere → null. */
declare function parseTicketRef(s: string): number | null;
/** Rohwert aus Discord-Formular oder Dashboard-Vorschau. */
type FormRawValue = string | string[] | boolean | null | undefined;
interface FormFile {
    name: string;
    size: number;
    contentType?: string | null;
    url: string;
}
/** Gespeicherte Antwort – Bezeichnung und Typ werden mitgespeichert, damit spätere Formularänderungen alte Tickets nicht verändern. */
interface FormAnswer {
    questionId: string;
    label: string;
    type: QuestionType;
    value: string;
    files?: FormFile[];
}
interface FormOptions {
    maxFileBytes?: number;
    allowedFileTypes?: readonly string[];
}
declare const FORM_FILE_TYPES: readonly ["image/png", "image/jpeg", "image/gif", "image/webp", "application/pdf", "text/plain"];
declare const FORM_MAX_FILE_BYTES: number;
declare const YES_NO: readonly ["Ja", "Nein"];
declare const activeFields: (fields: TicketQuestion[]) => TicketQuestion[];
/** Auswahloptionen eines Felds (Ja/Nein und Kontrollkästchen haben feste Werte). */
declare const fieldOptions: (q: TicketQuestion) => string[];
/** Datum `TT.MM.JJJJ` oder `JJJJ-MM-TT` → `TT.MM.JJJJ`, sonst null (auch ungültige Tage wie 31.02.). */
declare function parseFormDate(s: string): string | null;
/** Prüft ein einzelnes Feld. `value`: Anzeige-/Speicherwert; `skipped`: optional und leer. */
declare function validateField(q: TicketQuestion, raw: FormRawValue, files?: FormFile[], o?: FormOptions): {
    error?: string;
    value?: string;
    skipped?: boolean;
    files?: FormFile[];
};
/**
 * Prüft ein Formular (oder einen Schritt davon, `only`). Unbekannte Werte werden ignoriert, deaktivierte Felder nicht abgefragt.
 * Ergebnis in Formular-Reihenfolge – genau das wird am Ticket gespeichert.
 */
declare function validateForm(fields: TicketQuestion[], raw: Record<string, FormRawValue>, files?: Record<string, FormFile[]>, o?: FormOptions & {
    only?: string[];
}): {
    ok: boolean;
    errors: Record<string, string>;
    answers: FormAnswer[];
};
/** Discord erlaubt höchstens 5 Eingaben je Formular → Felder in Schritte zu je 5 aufteilen (Reihenfolge bleibt). */
declare const FORM_FIELDS_PER_MODAL = 5;
declare function planFormSteps(fields: TicketQuestion[], perStep?: number): string[][];
/** Ein Feld im Discord-Formular (der Bot baut daraus die Komponenten). */
interface FormModalField {
    id: string;
    label: string;
    description?: string;
    kind: 'text' | 'paragraph' | 'select' | 'file';
    required: boolean;
    placeholder?: string;
    minLength?: number;
    maxLength?: number;
    value?: string;
    options?: {
        label: string;
        value: string;
        default?: boolean;
    }[];
    minValues?: number;
    maxValues?: number;
}
interface FormModalSpec {
    id: string;
    title: string;
    fields: FormModalField[];
}
/** Discord-Formular für einen Schritt; `prefill`: zuletzt eingegebene Werte (nach einem Prüffehler erneut anzeigen). */
declare function formModal(customId: string, title: string, fields: TicketQuestion[], prefill?: Record<string, FormRawValue>): FormModalSpec;
/** Feste Bedeutung eines Status (unabhängig vom änderbaren Namen). */
declare const TICKET_STATUS_KEYS: {
    readonly OPEN: "Offen";
    readonly CLAIMED: "Übernommen";
    readonly IN_PROGRESS: "In Bearbeitung";
    readonly WAITING_USER: "Wartet auf Nutzer";
    readonly WAITING_INTERNAL: "Wartet auf interne Rückmeldung";
    readonly RESOLVED: "Gelöst";
    readonly ESCALATED: "Eskaliert";
    readonly CLOSED: "Geschlossen";
    readonly ARCHIVED: "Archiviert";
};
type TicketStatusKey = keyof typeof TICKET_STATUS_KEYS;
interface StatusRef {
    kind: string;
    key?: string | null;
}
type StatusChangeVia = 'status' | 'close' | 'reopen' | 'archive';
/** Zentrale Prüfung eines Statuswechsels; liefert den Grund, warum er nicht erlaubt ist (oder null). Rechte prüft der Aufrufer (`statusPermission`). */
declare function checkStatusChange(from: StatusRef, to: StatusRef, via: StatusChangeVia): string | null;
/** Recht, das ein Wechsel auf diesen Status braucht. */
declare const statusPermission: (to: StatusRef) => "ticket.change_status" | "ticket.archive";
interface SlaInput {
    createdAt: Date;
    firstResponseAt: Date | null;
    closedAt: Date | null;
    waitingSince: Date | null;
    waitingSeconds: number;
    firstResponseMinutes: number | null;
    resolutionMinutes: number | null;
}
/**
 * SLA nur mit eingestellten Zielzeiten (keine erfundenen Fristen). Die Lösungszeit ruht, solange auf den Nutzer gewartet wird.
 */
declare function slaState(t: SlaInput, now?: Date): {
    firstDueAt: Date | null;
    resolveDueAt: Date | null;
    paused: boolean;
    firstOverdue: boolean;
    resolveOverdue: boolean;
};

/**
 * Ticket-System – Erweiterungen (Panels mit eigenen Limits/Automatik, Auslastung, Automatisierungen je Ticket,
 * Bewertungsskala, Statistik-Hilfen). Reine Funktionen: gleiche Regeln in API, Bot und Dashboard.
 */
type LoadLevel = 'none' | 'normal' | 'warn' | 'full';
/** Warnanzeige ab diesem Anteil der Auslastungsgrenze, „voll“ ab 100 %. */
declare const LOAD_WARN_RATIO = 0.8;
/** Auslastung einer Kategorie: ohne Grenze `none`, unter 80 % `normal`, ab 80 % `warn`, ab 100 % `full`. */
declare function loadLevel(open: number, capacity: number): LoadLevel;
declare const LOAD_DOT: Record<LoadLevel, string>;
declare const LOAD_LABEL: Record<LoadLevel, string>;
/** Verhalten bei voller Auslastung: neue Tickets verhindern oder trotzdem öffnen (mit Hinweis an Ersteller und Team). */
declare const CAPACITY_ACTIONS: {
    readonly BLOCK: "Neue Tickets verhindern";
    readonly WARN: "Trotzdem öffnen, mit Hinweis";
};
type CapacityAction = keyof typeof CAPACITY_ACTIONS;
/**
 * Alle Automatisierungen eines Tickets. Minuten-Werte: 0 = aus.
 * Panels legen Standardwerte fest; eine Kategorie übernimmt sie (`automationSource = PANEL`) oder nutzt eigene Werte (`CATEGORY`).
 */
interface TicketAutomation {
    /** automatisch schließen nach so vielen Minuten ohne Aktivität */
    autoCloseMinutes: number;
    /** Warnung so viele Minuten vor dem automatischen Schließen */
    autoCloseWarnMinutes: number;
    /** Ersteller erinnern, wenn er so lange nicht auf das Team geantwortet hat */
    creatorReminderMinutes: number;
    /** Team erinnern, wenn ein Ticket so lange ohne Antwort des Teams ist (nicht übernommene Tickets) */
    teamReminderMinutes: number;
    /** Bearbeiter markieren, wenn ein übernommenes Ticket so lange ruht; nach derselben Zeit freigeben */
    staffAlertMinutes: number;
    /** Übernahme freigeben nach so vielen Minuten ohne Aktivität */
    autoUnclaimMinutes: number;
    /** erstes Teammitglied, das schreibt, übernimmt das Ticket */
    autoClaimOnMessage: boolean;
    /** nach bestätigter Schließungsanfrage automatisch schließen */
    closeRequestCloses: boolean;
    /** Schließungsanfrage ohne Reaktion nach so vielen Minuten: Ticket schließen */
    closeRequestTimeoutMinutes: number;
    /** automatische Antwort an den Ersteller, wenn das Team so lange nicht reagiert hat */
    noResponseMinutes: number;
}
declare const AUTOMATION_KEYS: readonly ["autoCloseMinutes", "autoCloseWarnMinutes", "creatorReminderMinutes", "teamReminderMinutes", "staffAlertMinutes", "autoUnclaimMinutes", "autoClaimOnMessage", "closeRequestCloses", "closeRequestTimeoutMinutes", "noResponseMinutes"];
declare const AUTOMATION_LABELS: Record<keyof TicketAutomation, string>;
declare const DEFAULT_AUTOMATION: TicketAutomation;
declare const AUTOMATION_SOURCES: {
    readonly CATEGORY: "Eigene Werte der Kategorie";
    readonly PANEL: "Standardwerte des Panels übernehmen";
};
type AutomationSource = keyof typeof AUTOMATION_SOURCES;
/** Gespeicherte (evtl. unvollständige/alte) Panel-Werte sicher lesen. */
declare function parseAutomation(raw: unknown): TicketAutomation;
/** Wirksame Automatik eines Tickets: Kategorie-Werte oder (bei `PANEL`) die Standardwerte des Panels, aus dem das Ticket stammt. */
declare function effectiveAutomation(cat: Partial<TicketAutomation> & {
    automationSource?: string | null;
}, panelAutomation?: unknown): TicketAutomation;
/** Läuft die Automatik für dieses Ticket? (dauerhaft aus oder bis zu einem Zeitpunkt pausiert) – gespeichert, übersteht Neustarts. */
declare function automationActive(t: {
    automationDisabled?: boolean | null;
    automationPausedUntil?: Date | string | null;
}, now?: Date): boolean;
/** Wer eine Schließungsanfrage bestätigen muss. */
declare const CLOSE_REQUEST_APPROVERS: {
    readonly CREATOR: "Ersteller";
    readonly STAFF: "Zuständiger Mitarbeiter";
    readonly BOTH: "Ersteller und zuständiger Mitarbeiter";
    readonly ANY: "Ersteller oder zuständiger Mitarbeiter";
};
type CloseRequestApprovers = keyof typeof CLOSE_REQUEST_APPROVERS;
/** Sind alle erforderlichen Bestätigungen da? `creator`/`staff`: hat der Ersteller bzw. ein zuständiger Mitarbeiter bestätigt. */
declare function closeRequestComplete(mode: string, a: {
    creator: boolean;
    staff: boolean;
}): boolean;
declare const RATING_SCALE_MIN = 2;
declare const RATING_SCALE_MAX = 10;
/** Beschriftung eines Bewertungs-Buttons: 1–5 als Sterne, größere Skalen als Zahl. */
declare const ratingLabel: (n: number, scale: number) => string;
/** Bewertung auf eine andere Skala umrechnen (z. B. 8/10 → 4/5), auf zwei Stellen gerundet. */
declare const normalizeRating: (stars: number, scale: number, to?: number) => number;
/** positiv/negativ unabhängig von der Skala (oberes bzw. unteres Drittel). */
declare const ratingTone: (stars: number, scale: number) => "positive" | "neutral" | "negative";
declare function median(xs: number[]): number | null;
/** Perzentil (lineare Interpolation, wie Excel PERZENTIL.INKL); leere Liste → null. */
declare function percentile(xs: number[], p: number): number | null;
/** Wochentag (0 = Montag … 6 = Sonntag) und Stunde einer Zeit in einer Zeitzone (für die Aktivitäts-Heatmap). */
declare function weekdayHour(d: Date, timeZone: string): {
    weekday: number;
    hour: number;
};
/** Kalendertag (JJJJ-MM-TT) in einer Zeitzone. */
declare const ticketDayKey: (d: Date, timeZone: string) => string;
/** Montag der Woche (JJJJ-MM-TT) in einer Zeitzone. */
declare function ticketWeekKey(d: Date, timeZone: string): string;

/**
 * KI-Bewerbungsprüfung (echte KI, z. B. Google Gemini): bewertet eine vorhandene Bewerbung anhand der tatsächlich gestellten
 * Fragen und der im Dashboard hinterlegten RP-Regeln/Auswahlkriterien. Nur Entscheidungshilfe – die KI nimmt nie an, lehnt
 * nie ab und ändert keinen Status. Hier liegt alles, was API, Bot und Dashboard gemeinsam brauchen: Kriterien, Prompt,
 * Ergebnis-Schema mit strenger Prüfung und das Entfernen personenbezogener Angaben vor dem Versand.
 */
/** Die zehn Prüfkriterien (Reihenfolge = Anzeige). */
declare const AI_REVIEW_CRITERIA: readonly [{
    readonly key: "vollstaendigkeit";
    readonly label: "Vollständigkeit der Bewerbung";
}, {
    readonly key: "regelverstaendnis";
    readonly label: "Verständnis der Roleplay-Regeln";
}, {
    readonly key: "antwortqualitaet";
    readonly label: "Qualität und Nachvollziehbarkeit der Antworten";
}, {
    readonly key: "situationsverhalten";
    readonly label: "Verhalten in beschriebenen Situationen";
}, {
    readonly key: "dienstverstaendnis";
    readonly label: "Verständnis der Aufgaben und Verantwortung im Polizeidienst";
}, {
    readonly key: "widersprueche";
    readonly label: "Widersprüche zwischen Antworten";
}, {
    readonly key: "unklare_angaben";
    readonly label: "Fehlende oder unklare Angaben";
}, {
    readonly key: "kommunikation";
    readonly label: "Verständlichkeit der Kommunikation";
}, {
    readonly key: "rueckfragen";
    readonly label: "Sinnvolle Rückfragen für ein Bewerbungsgespräch";
}, {
    readonly key: "auswahlkriterien";
    readonly label: "Übereinstimmung mit den konfigurierten Auswahlkriterien";
}];
type AiReviewCriterion = (typeof AI_REVIEW_CRITERIA)[number]['key'];
declare const AI_REVIEW_RATINGS: readonly ["gut", "ausreichend", "mangelhaft", "nicht_beurteilbar"];
type AiReviewRating = (typeof AI_REVIEW_RATINGS)[number];
declare const AI_REVIEW_RATING_LABEL: Record<AiReviewRating, string>;
declare const AI_REVIEW_OVERALL: readonly ["stark", "solide", "schwach", "nicht_beurteilbar"];
type AiReviewOverall = (typeof AI_REVIEW_OVERALL)[number];
declare const AI_REVIEW_OVERALL_LABEL: Record<AiReviewOverall, string>;
/** Empfehlung für den nächsten Prüfschritt – nie eine Entscheidung. */
declare const AI_REVIEW_RECOMMENDATIONS: readonly ["geeignet", "rueckfragen_noetig", "manuelle_pruefung"];
type AiReviewRecommendation = (typeof AI_REVIEW_RECOMMENDATIONS)[number];
declare const AI_REVIEW_RECOMMENDATION_LABEL: Record<AiReviewRecommendation, string>;
declare const AI_REVIEW_DISCLAIMER = "KI-Entscheidungshilfe \u2013 kein Urteil. Der Richtwert ist keine objektive Bewertung und keine Erfolgswahrscheinlichkeit; die Entscheidung trifft immer ein Mensch.";
/** Geprüftes Ergebnis, wie es gespeichert und angezeigt wird. */
declare const aiReviewResultSchema: z.ZodObject<{
    gesamt: z.ZodObject<{
        einstufung: z.ZodEnum<["stark", "solide", "schwach", "nicht_beurteilbar"]>;
        /** Richtwert 0–10; null = nicht beurteilbar */
        punkte: z.ZodEffects<z.ZodNullable<z.ZodNumber>, number | null, unknown>;
        begruendung: z.ZodEffects<z.ZodString, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        einstufung: "nicht_beurteilbar" | "stark" | "solide" | "schwach";
        punkte: number | null;
        begruendung: string;
    }, {
        einstufung: "nicht_beurteilbar" | "stark" | "solide" | "schwach";
        punkte?: unknown;
        begruendung?: unknown;
    }>;
    kriterien: z.ZodArray<z.ZodObject<{
        kriterium: z.ZodEnum<["kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien", ...("kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien")[]]>;
        bewertung: z.ZodEnum<["gut", "ausreichend", "mangelhaft", "nicht_beurteilbar"]>;
        begruendung: z.ZodEffects<z.ZodString, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        begruendung: string;
        kriterium: "kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien";
        bewertung: "gut" | "ausreichend" | "mangelhaft" | "nicht_beurteilbar";
    }, {
        kriterium: "kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien";
        bewertung: "gut" | "ausreichend" | "mangelhaft" | "nicht_beurteilbar";
        begruendung?: unknown;
    }>, "many">;
    staerken: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], unknown>;
    schwaechen: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], unknown>;
    fehlende_angaben: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], unknown>;
    widersprueche: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], unknown>;
    rueckfragen: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], unknown>;
    unsicherheiten: z.ZodEffects<z.ZodArray<z.ZodString, "many">, string[], unknown>;
    empfehlung: z.ZodEnum<["geeignet", "rueckfragen_noetig", "manuelle_pruefung"]>;
    empfehlung_begruendung: z.ZodEffects<z.ZodString, string, unknown>;
}, "strip", z.ZodTypeAny, {
    widersprueche: string[];
    rueckfragen: string[];
    gesamt: {
        einstufung: "nicht_beurteilbar" | "stark" | "solide" | "schwach";
        punkte: number | null;
        begruendung: string;
    };
    kriterien: {
        begruendung: string;
        kriterium: "kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien";
        bewertung: "gut" | "ausreichend" | "mangelhaft" | "nicht_beurteilbar";
    }[];
    staerken: string[];
    schwaechen: string[];
    fehlende_angaben: string[];
    unsicherheiten: string[];
    empfehlung: "geeignet" | "rueckfragen_noetig" | "manuelle_pruefung";
    empfehlung_begruendung: string;
}, {
    gesamt: {
        einstufung: "nicht_beurteilbar" | "stark" | "solide" | "schwach";
        punkte?: unknown;
        begruendung?: unknown;
    };
    kriterien: {
        kriterium: "kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien";
        bewertung: "gut" | "ausreichend" | "mangelhaft" | "nicht_beurteilbar";
        begruendung?: unknown;
    }[];
    empfehlung: "geeignet" | "rueckfragen_noetig" | "manuelle_pruefung";
    widersprueche?: unknown;
    rueckfragen?: unknown;
    staerken?: unknown;
    schwaechen?: unknown;
    fehlende_angaben?: unknown;
    unsicherheiten?: unknown;
    empfehlung_begruendung?: unknown;
}>;
type AiReviewResult = z.infer<typeof aiReviewResultSchema>;
/**
 * Antworttext der KI prüfen. Ungültiges JSON, fehlende Gesamtbewertung oder Empfehlung → Fehler (nichts wird gespeichert).
 * Kriterien, die fehlen oder unbekannt sind, werden ausdrücklich als „nicht beurteilbar“ ergänzt bzw. verworfen.
 */
declare function parseAiReview(raw: string): {
    ok: true;
    result: AiReviewResult;
} | {
    ok: false;
    error: string;
};
declare const aiReviewSettingsSchema: z.ZodObject<{
    /** KI-Prüfung auf diesem Server anbieten */
    enabled: z.ZodDefault<z.ZodBoolean>;
    /**
     * Neue Bewerbungen (Dashboard/Web und Discord) automatisch im Hintergrund analysieren. Begrenzt durch Tageslimit und
     * gleichzeitige Analysen; ein Ausfall des KI-Dienstes stört die Bewerbung nie. Bestehende Einstellungen ohne das Feld → an.
     */
    auto: z.ZodDefault<z.ZodBoolean>;
    /** Geltende RP-Regeln (Auszug) – ohne Regeln bewertet die KI das Regelverständnis ausdrücklich als „nicht beurteilbar“ */
    rules: z.ZodDefault<z.ZodString>;
    /** Auswahlkriterien des Teams – ohne Kriterien „nicht beurteilbar“ */
    criteria: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    enabled: boolean;
    criteria: string;
    auto: boolean;
    rules: string;
}, {
    enabled?: boolean | undefined;
    criteria?: string | undefined;
    auto?: boolean | undefined;
    rules?: string | undefined;
}>;
type AiReviewSettings = z.infer<typeof aiReviewSettingsSchema>;
/** Entfernt Kontaktdaten und Kennungen aus Freitext (E-Mail, Telefon, Links, Discord-IDs/Erwähnungen, IP-Adressen). */
declare function redactPersonalData(s: string): string;
interface AiReviewInput {
    /** Name der Bewerbung (z. B. „EN Polizei“, „SEK“) */
    typeName: string;
    answers: {
        question: string;
        answer: string;
    }[];
    settings?: Partial<AiReviewSettings>;
}
interface AiReviewPrompt {
    system: string;
    user: string;
    chars: number;
    truncated: boolean;
    omitted: number;
}
declare const AI_REVIEW_SYSTEM_PROMPT: string;
/** Baut die Anfrage: nur Fragen + Antworten (ohne Namen/IDs), Kontaktdaten entfernt, Länge begrenzt. */
declare function buildAiReviewPrompt(input: AiReviewInput, limits?: {
    maxChars?: number;
    maxAnswerChars?: number;
}): AiReviewPrompt;
/**
 * Stabiler Text, aus dem der „Fingerabdruck“ einer Bewerbung (Hash) berechnet wird: ändert sich eine Antwort oder eine
 * hinterlegte Regel, gilt ein gespeichertes Ergebnis als möglicherweise veraltet.
 */
declare function aiReviewFingerprintSource(input: AiReviewInput): string;
/** Antwort-Schema für Gemini (`generationConfig.responseSchema`, OpenAPI-Teilmenge). Geprüft wird trotzdem serverseitig. */
declare const AI_REVIEW_RESPONSE_SCHEMA: {
    readonly type: "OBJECT";
    readonly properties: {
        readonly gesamt: {
            readonly type: "OBJECT";
            readonly properties: {
                readonly einstufung: {
                    readonly type: "STRING";
                    readonly enum: readonly ["stark", "solide", "schwach", "nicht_beurteilbar"];
                };
                readonly punkte: {
                    readonly type: "INTEGER";
                    readonly nullable: true;
                };
                readonly begruendung: {
                    readonly type: "STRING";
                };
            };
            readonly required: readonly ["einstufung", "punkte", "begruendung"];
        };
        readonly kriterien: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "OBJECT";
                readonly properties: {
                    readonly kriterium: {
                        readonly type: "STRING";
                        readonly enum: readonly ["kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien", ...("kommunikation" | "vollstaendigkeit" | "regelverstaendnis" | "antwortqualitaet" | "situationsverhalten" | "dienstverstaendnis" | "widersprueche" | "unklare_angaben" | "rueckfragen" | "auswahlkriterien")[]];
                    };
                    readonly bewertung: {
                        readonly type: "STRING";
                        readonly enum: readonly ["gut", "ausreichend", "mangelhaft", "nicht_beurteilbar"];
                    };
                    readonly begruendung: {
                        readonly type: "STRING";
                    };
                };
                readonly required: readonly ["kriterium", "bewertung", "begruendung"];
            };
        };
        readonly staerken: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly schwaechen: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly fehlende_angaben: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly widersprueche: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly rueckfragen: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly unsicherheiten: {
            readonly type: "ARRAY";
            readonly items: {
                readonly type: "STRING";
            };
        };
        readonly empfehlung: {
            readonly type: "STRING";
            readonly enum: readonly ["geeignet", "rueckfragen_noetig", "manuelle_pruefung"];
        };
        readonly empfehlung_begruendung: {
            readonly type: "STRING";
        };
    };
    readonly required: readonly ["gesamt", "kriterien", "staerken", "schwaechen", "fehlende_angaben", "widersprueche", "rueckfragen", "unsicherheiten", "empfehlung", "empfehlung_begruendung"];
};
/**
 * Unterstützte KI-Anbieter (modular, Auswahl über `AI_PROVIDER` auf dem Server). Alle außer Gemini sprechen die
 * OpenAI-kompatible Chat-Completions-Schnittstelle. Kostenlose Stufen gibt es bei mehreren Anbietern – dauerhaft garantiert ist das nicht.
 */
declare const AI_PROVIDERS: readonly ["gemini", "groq", "openrouter", "mistral", "ollama"];
type AiProviderName = (typeof AI_PROVIDERS)[number];
declare const AI_PROVIDER_LABEL: Record<AiProviderName, string>;
/** Herkunft einer Analyse: Dashboard-Klick, Discord-Button oder automatisch bei neuer Bewerbung. */
type AiReviewVia = 'WEB' | 'DISCORD' | 'AUTO';
declare const AI_REVIEW_VIA_LABEL: Record<AiReviewVia, string>;
type AiReviewStatus = 'RUNNING' | 'DONE' | 'FAILED';
interface AiReviewView {
    id: string;
    status: AiReviewStatus;
    result: AiReviewResult | null;
    error: string | null;
    provider: string;
    model: string | null;
    requestedByName: string | null;
    via: AiReviewVia;
    createdAt: string;
    finishedAt: string | null;
    truncated: boolean;
}
interface AiReviewState {
    /** KI-Schlüssel auf dem Server hinterlegt und Prüfung auf diesem Server eingeschaltet */
    available: boolean;
    /** Grund, warum nicht verfügbar */
    reason: string | null;
    /** neuestes Ergebnis (laufend, fertig oder fehlgeschlagen) */
    review: AiReviewView | null;
    /** letztes erfolgreiches Ergebnis (bleibt sichtbar, wenn eine neue Analyse fehlschlägt) */
    lastDone: AiReviewView | null;
    /** Bewerbung oder Regeln seit dem letzten erfolgreichen Ergebnis geändert */
    stale: boolean;
}

/**
 * Persönliche Erinnerungen (`/remind-me in what dm`): Zeitangabe prüfen, DM-Option als Wahrheitswert auswerten,
 * Verschieben um 10 Minuten, 30 Minuten, 1 Stunde oder 1 Tag. Gemeinsam für Bot und API.
 */
declare const REMINDER_MIN_MS = 60000;
declare const REMINDER_MAX_MS: number;
declare const REMINDER_TEXT_MAX = 1000;
/** offene Erinnerungen je Person */
declare const REMINDER_MAX_PENDING = 25;
/** Buttons unter einer ausgelösten Erinnerung (Minuten) */
declare const REMINDER_SNOOZE: readonly [{
    readonly minutes: 10;
    readonly label: "10 Minuten";
}, {
    readonly minutes: 30;
    readonly label: "30 Minuten";
}, {
    readonly minutes: 60;
    readonly label: "1 Stunde";
}, {
    readonly minutes: 1440;
    readonly label: "1 Tag";
}];
declare const REMINDER_SNOOZE_MINUTES: readonly number[];
/**
 * Zeitangabe wie „10m“, „30 min“, „1h“, „1 Stunde 30 Minuten“, „1h30m“, „1,5 h“, „2 Tage“ oder nur „45“ (= Minuten).
 * Mindestens 1 Minute, höchstens 365 Tage. Unbekannte Teile werden abgelehnt statt still ignoriert.
 */
declare function parseReminderDuration(input: unknown): {
    ok: true;
    ms: number;
} | {
    ok: false;
    error: string;
};
/**
 * DM-Option als Wahrheitswert: Discord liefert `true`/`false`; zusätzlich werden Texte wie „True“, „False“, „ja“, „nein“,
 * „1“, „0“ akzeptiert (z. B. aus älteren Befehlsversionen oder Weiterleitungen). Leer/unbekannt → Standard.
 */
declare function parseBool(v: unknown, fallback?: boolean): boolean;
/** „1 Tag 2 Stunden“, „30 Minuten“ – für Bestätigungen. */
declare function formatReminderDuration(ms: number): string;

/** Standard-Zeitzone, wenn nichts eingestellt ist (Berichte, Transkripte, Wochen-Reset). */
declare const DEFAULT_TIME_ZONE = "Europe/Berlin";
/** Gültige IANA-Zeitzone (z. B. „Europe/Berlin“)? Ungültige Werte würden Datumsanzeigen abstürzen lassen. */
declare function isTimeZone(tz: unknown): tz is string;
/** Alle Zeitzonen der Laufzeit (für Auswahllisten); häufige zuerst, UTC immer enthalten. */
declare function timeZones(): string[];

/**
 * Berechtigungsmatrix (zentraler Berechtigungseditor): je Rolle und Rechte-Bereich (Präfix des Rechts, z. B. `personnel`)
 * eine Zugriffsstufe. Die Stufen werden in die bestehenden Einzelrechte (RolePermission) übersetzt – es gibt KEINE zweite
 * Rechte-Logik: Prüfungen laufen weiter über `resolvePermission`.
 *
 * Priorität (unverändert, siehe resolvePermission): 1. Benutzer-Sperre (DENY) 2. Benutzer-Sonderrecht (ALLOW)
 * 3. höchste Rolle mit Angabe: DENY vor ALLOW 4. Standard: kein Zugriff.
 * Stufe `blocked` setzt eine ausdrückliche Sperre (`<bereich>.*` DENY) – sie gilt gegen ALLOW derselben oder niedrigerer Rollen.
 */
declare const ACCESS_LEVELS: readonly ["none", "view", "edit", "full", "blocked"];
type AccessLevel = (typeof ACCESS_LEVELS)[number];
/** Ergebnis beim Lesen: zusätzlich `custom`, wenn die Einzelrechte keiner Stufe genau entsprechen. */
type AccessLevelState = AccessLevel | 'custom';
declare const ACCESS_LEVEL_LABEL: Record<AccessLevelState, string>;
type AccessArea = keyof typeof PERMISSION_CATALOG;
declare const ACCESS_AREAS: AccessArea[];
declare function areaActions(area: AccessArea): readonly string[];
/** Einzelrechte, die eine Stufe verleiht. */
declare function accessLevelGrants(area: AccessArea, level: AccessLevel): {
    permission: string;
    effect: 'ALLOW' | 'DENY';
}[];
/** Stufe einer Rolle aus ihren Einzelrechten (nur die zum Bereich gehörigen zählen). */
declare function accessLevelOf(area: AccessArea, grants: readonly {
    permission: string;
    effect: string;
}[]): AccessLevelState;
/**
 * Neue Rechte-Liste einer Rolle nach dem Setzen einer Stufe: alle Einträge des Bereichs werden durch die Stufe ersetzt,
 * Rechte anderer Bereiche (und `*`) bleiben unverändert.
 */
declare function applyAccessLevel(current: readonly {
    permission: string;
    effect: 'ALLOW' | 'DENY';
}[], area: AccessArea, level: AccessLevel): {
    permission: string;
    effect: "ALLOW" | "DENY";
}[];
/** Rechte, die sich zwischen zwei Rechte-Listen geändert haben (für Protokoll und Hinweise). */
declare function accessDiff(before: readonly {
    permission: string;
    effect: string;
}[], after: readonly {
    permission: string;
    effect: string;
}[]): {
    added: string[];
    removed: string[];
};
/** Rechte, die der Berechtigungseditor selbst braucht – ohne sie würde man sich aussperren. */
declare const LOCKOUT_CRITICAL: readonly string[];
declare const isCatalogPermission: (p: string) => boolean;

declare const ORG_UNIT_KINDS: readonly ["LEADERSHIP", "DEPUTY_LEADERSHIP", "DEPARTMENT", "DUTY_GROUP", "UNIT", "OTHER"];
type OrgUnitKind = (typeof ORG_UNIT_KINDS)[number];
declare const ORG_UNIT_KIND_LABEL: Record<OrgUnitKind, string>;
declare const orgUnitSchema: z.ZodObject<{
    name: z.ZodString;
    kind: z.ZodEnum<["LEADERSHIP", "DEPUTY_LEADERSHIP", "DEPARTMENT", "DUTY_GROUP", "UNIT", "OTHER"]>;
    parentId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    responsibilities: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** Verknüpfung mit einer Abteilung aus den Personal-Einstellungen: Mitglieder = Personalakten mit dieser Abteilung (keine doppelte Pflege). */
    departmentName: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    leaderPersonnelId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    deputyPersonnelId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    position: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    kind: "OTHER" | "LEADERSHIP" | "DEPUTY_LEADERSHIP" | "DEPARTMENT" | "DUTY_GROUP" | "UNIT";
    name: string;
    color?: string | null | undefined;
    description?: string | null | undefined;
    parentId?: string | null | undefined;
    responsibilities?: string | null | undefined;
    departmentName?: string | null | undefined;
    leaderPersonnelId?: string | null | undefined;
    deputyPersonnelId?: string | null | undefined;
    position?: number | undefined;
}, {
    kind: "OTHER" | "LEADERSHIP" | "DEPUTY_LEADERSHIP" | "DEPARTMENT" | "DUTY_GROUP" | "UNIT";
    name: string;
    color?: string | null | undefined;
    description?: string | null | undefined;
    parentId?: string | null | undefined;
    responsibilities?: string | null | undefined;
    departmentName?: string | null | undefined;
    leaderPersonnelId?: string | null | undefined;
    deputyPersonnelId?: string | null | undefined;
    position?: number | undefined;
}>;
type OrgUnitInput = z.infer<typeof orgUnitSchema>;
interface OrgNodeLike {
    id: string;
    parentId: string | null;
}
/** Alle Unterknoten (ohne den Knoten selbst). */
declare function orgDescendants(nodes: readonly OrgNodeLike[], id: string): Set<string>;
/** Würde `newParentId` als übergeordnete Einheit von `id` einen Kreis erzeugen? */
declare function orgWouldCycle(nodes: readonly OrgNodeLike[], id: string, newParentId: string | null | undefined): boolean;
/** Übergeordnete Einheiten von unten nach oben. */
declare function orgAncestors(nodes: readonly OrgNodeLike[], id: string): string[];
type OrgTree<T> = T & {
    children: OrgTree<T>[];
};
/** Baum aus flacher Liste; verwaiste Einträge (Elternteil fehlt) werden Wurzeln. */
declare function buildOrgTree<T extends OrgNodeLike & {
    position?: number;
    name?: string;
}>(nodes: readonly T[]): OrgTree<T>[];
declare const QUALIFICATION_STATUSES: readonly ["PENDING", "ACTIVE", "SUSPENDED", "REVOKED", "EXPIRED"];
type QualificationStatus = (typeof QUALIFICATION_STATUSES)[number];
declare const QUALIFICATION_STATUS_LABEL: Record<QualificationStatus, string>;
declare const QUALIFICATION_SOURCES: readonly ["MANUAL", "TRAINING", "EXAM", "PRACTICAL", "LEGACY"];
type QualificationSource = (typeof QUALIFICATION_SOURCES)[number];
declare const QUALIFICATION_SOURCE_LABEL: Record<QualificationSource, string>;
/** Wirksamer Status: aktive Qualifikationen mit überschrittenem Ablaufdatum gelten als abgelaufen. */
declare function effectiveQualificationStatus(q: {
    status: string;
    expiresAt?: Date | string | null;
}, now?: Date): QualificationStatus;
declare const qualificationDefSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** in der Leitstelle/MDT zur Einsatzkoordination anzeigen */
    operational: z.ZodDefault<z.ZodBoolean>;
    /** Gültigkeit in Tagen (leer = unbegrenzt) */
    validDays: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    /**
     * Bei bestandener Ausbildung/Prüfung direkt aktiv (true) oder erst nach Bestätigung durch jemanden mit `qualification.grant` (false, Standard).
     * Bestehen ist eine bestätigte Leistung – aber die Freigabe bleibt standardmäßig eine bewusste menschliche Entscheidung.
     */
    autoGrant: z.ZodDefault<z.ZodBoolean>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    active: boolean;
    operational: boolean;
    autoGrant: boolean;
    color?: string | null | undefined;
    description?: string | null | undefined;
    validDays?: number | null | undefined;
}, {
    name: string;
    color?: string | null | undefined;
    active?: boolean | undefined;
    description?: string | null | undefined;
    operational?: boolean | undefined;
    validDays?: number | null | undefined;
    autoGrant?: boolean | undefined;
}>;
type QualificationDefInput = z.infer<typeof qualificationDefSchema>;
declare const practicalCriterionSchema: z.ZodObject<{
    id: z.ZodString;
    label: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    maxPoints: z.ZodNumber;
    /** Pflichtkriterium: muss mindestens `minPoints` erreichen, sonst nicht bestanden */
    required: z.ZodDefault<z.ZodBoolean>;
    minPoints: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    label: string;
    required: boolean;
    id: string;
    maxPoints: number;
    description?: string | undefined;
    minPoints?: number | undefined;
}, {
    label: string;
    id: string;
    maxPoints: number;
    required?: boolean | undefined;
    description?: string | undefined;
    minPoints?: number | undefined;
}>;
type PracticalCriterion = z.infer<typeof practicalCriterionSchema>;
declare const practicalExamSchema: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** Prüfungsaufgaben (Szenario, Ablauf) */
    tasks: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    criteria: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        label: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        maxPoints: z.ZodNumber;
        /** Pflichtkriterium: muss mindestens `minPoints` erreichen, sonst nicht bestanden */
        required: z.ZodDefault<z.ZodBoolean>;
        minPoints: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        required: boolean;
        id: string;
        maxPoints: number;
        description?: string | undefined;
        minPoints?: number | undefined;
    }, {
        label: string;
        id: string;
        maxPoints: number;
        required?: boolean | undefined;
        description?: string | undefined;
        minPoints?: number | undefined;
    }>, "many">;
    /** Bestehensgrenze in Punkten */
    passPoints: z.ZodNumber;
    examinerIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    trainingId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    qualificationDefId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    active: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    title: string;
    active: boolean;
    examinerIds: string[];
    criteria: {
        label: string;
        required: boolean;
        id: string;
        maxPoints: number;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    description?: string | null | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}, {
    title: string;
    criteria: {
        label: string;
        id: string;
        maxPoints: number;
        required?: boolean | undefined;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    active?: boolean | undefined;
    description?: string | null | undefined;
    examinerIds?: string[] | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}>, {
    title: string;
    active: boolean;
    examinerIds: string[];
    criteria: {
        label: string;
        required: boolean;
        id: string;
        maxPoints: number;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    description?: string | null | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}, {
    title: string;
    criteria: {
        label: string;
        id: string;
        maxPoints: number;
        required?: boolean | undefined;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    active?: boolean | undefined;
    description?: string | null | undefined;
    examinerIds?: string[] | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}>, {
    title: string;
    active: boolean;
    examinerIds: string[];
    criteria: {
        label: string;
        required: boolean;
        id: string;
        maxPoints: number;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    description?: string | null | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}, {
    title: string;
    criteria: {
        label: string;
        id: string;
        maxPoints: number;
        required?: boolean | undefined;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    active?: boolean | undefined;
    description?: string | null | undefined;
    examinerIds?: string[] | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}>, {
    title: string;
    active: boolean;
    examinerIds: string[];
    criteria: {
        label: string;
        required: boolean;
        id: string;
        maxPoints: number;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    description?: string | null | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}, {
    title: string;
    criteria: {
        label: string;
        id: string;
        maxPoints: number;
        required?: boolean | undefined;
        description?: string | undefined;
        minPoints?: number | undefined;
    }[];
    passPoints: number;
    active?: boolean | undefined;
    description?: string | null | undefined;
    examinerIds?: string[] | undefined;
    trainingId?: string | null | undefined;
    tasks?: string | null | undefined;
    qualificationDefId?: string | null | undefined;
}>;
type PracticalExamInput = z.infer<typeof practicalExamSchema>;
type PracticalScores = Record<string, {
    points: number;
    note?: string;
}>;
/** Auswertung einer praktischen Prüfung – nachvollziehbar je Kriterium. */
declare function scorePractical(criteria: readonly PracticalCriterion[], scores: PracticalScores, passPoints: number): {
    total: number;
    max: number;
    complete: boolean;
    missing: string[];
    invalid: string[];
    failedRequired: string[];
    passed: boolean;
    percent: number;
};
declare const LEARNING_KINDS: readonly ["TEXT", "RULES", "GUIDE", "MEDIA", "QUIZ"];
declare const LEARNING_KIND_LABEL: Record<(typeof LEARNING_KINDS)[number], string>;
declare const learningMaterialSchema: z.ZodObject<{
    title: z.ZodString;
    kind: z.ZodEnum<["TEXT", "RULES", "GUIDE", "MEDIA", "QUIZ"]>;
    body: z.ZodDefault<z.ZodString>;
    mediaIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    trainingIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    qualificationDefId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    /** Wissensabfrage: verknüpfte (Theorie-)Prüfung */
    examId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    published: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    title: string;
    kind: "TEXT" | "RULES" | "GUIDE" | "MEDIA" | "QUIZ";
    body: string;
    mediaIds: string[];
    trainingIds: string[];
    published: boolean;
    qualificationDefId?: string | null | undefined;
    examId?: string | null | undefined;
}, {
    title: string;
    kind: "TEXT" | "RULES" | "GUIDE" | "MEDIA" | "QUIZ";
    qualificationDefId?: string | null | undefined;
    body?: string | undefined;
    mediaIds?: string[] | undefined;
    trainingIds?: string[] | undefined;
    examId?: string | null | undefined;
    published?: boolean | undefined;
}>;
type LearningMaterialInput = z.infer<typeof learningMaterialSchema>;
declare const PERSONNEL_NOTE_CATEGORIES: readonly ["Allgemein", "Leistung", "Gespräch", "Ausbildung", "Dienstbetrieb", "Sonstiges"];
declare const PERSONNEL_DOCUMENT_KINDS: readonly ["PERSONNEL", "TRAINING", "EXAM", "OTHER"];
declare const PERSONNEL_DOCUMENT_KIND_LABEL: Record<(typeof PERSONNEL_DOCUMENT_KINDS)[number], string>;
declare const HELP_ARTICLE_KINDS: readonly ["ARTICLE", "GUIDE", "FAQ"];
declare const HELP_ARTICLE_KIND_LABEL: Record<(typeof HELP_ARTICLE_KINDS)[number], string>;
declare const HELP_ARTICLE_STATUSES: readonly ["DRAFT", "PUBLISHED", "ARCHIVED"];
declare const HELP_ARTICLE_STATUS_LABEL: Record<(typeof HELP_ARTICLE_STATUSES)[number], string>;
declare const helpCategorySchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    icon: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    position: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description?: string | null | undefined;
    icon?: string | null | undefined;
    position?: number | undefined;
}, {
    name: string;
    description?: string | null | undefined;
    icon?: string | null | undefined;
    position?: number | undefined;
}>;
declare const helpArticleSchema: z.ZodObject<{
    title: z.ZodString;
    categoryId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    kind: z.ZodDefault<z.ZodEnum<["ARTICLE", "GUIDE", "FAQ"]>>;
    summary: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    body: z.ZodDefault<z.ZodString>;
    mediaIds: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    status: z.ZodDefault<z.ZodEnum<["DRAFT", "PUBLISHED", "ARCHIVED"]>>;
    /** Änderungsgrund (Änderungsverlauf) */
    changeNote: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "DRAFT" | "ARCHIVED" | "PUBLISHED";
    title: string;
    kind: "GUIDE" | "ARTICLE" | "FAQ";
    body: string;
    mediaIds: string[];
    tags: string[];
    categoryId?: string | null | undefined;
    summary?: string | null | undefined;
    changeNote?: string | undefined;
}, {
    title: string;
    status?: "DRAFT" | "ARCHIVED" | "PUBLISHED" | undefined;
    kind?: "GUIDE" | "ARTICLE" | "FAQ" | undefined;
    body?: string | undefined;
    mediaIds?: string[] | undefined;
    categoryId?: string | null | undefined;
    summary?: string | null | undefined;
    tags?: string[] | undefined;
    changeNote?: string | undefined;
}>;
type HelpArticleInput = z.infer<typeof helpArticleSchema>;
/** URL-Kürzel aus dem Titel (ä → ae …), höchstens 80 Zeichen. */
declare function helpSlug(title: string): string;
declare const BACKUP_SCOPES: readonly ["FULL", "DATABASE", "CONFIG", "FILES", "MODULE"];
type BackupScope = (typeof BACKUP_SCOPES)[number];
declare const BACKUP_SCOPE_LABEL: Record<BackupScope, string>;
declare const BACKUP_FREQUENCIES: readonly ["off", "hourly", "daily", "weekly", "monthly"];
type BackupFrequency = (typeof BACKUP_FREQUENCIES)[number];
declare const backupScheduleSchema: z.ZodObject<{
    frequency: z.ZodDefault<z.ZodEnum<["off", "hourly", "daily", "weekly", "monthly"]>>;
    /** Uhrzeit (UTC-Stunde) für täglich/wöchentlich/monatlich */
    hour: z.ZodDefault<z.ZodNumber>;
    /** 0 = Sonntag … 6 = Samstag (wöchentlich) */
    weekday: z.ZodDefault<z.ZodNumber>;
    /** Tag im Monat (monatlich, 1–28) */
    monthDay: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    weekday: number;
    hour: number;
    frequency: "off" | "hourly" | "daily" | "weekly" | "monthly";
    monthDay: number;
}, {
    weekday?: number | undefined;
    hour?: number | undefined;
    frequency?: "off" | "hourly" | "daily" | "weekly" | "monthly" | undefined;
    monthDay?: number | undefined;
}>;
type BackupSchedule = z.infer<typeof backupScheduleSchema>;
/** Ist laut Zeitplan ein automatisches Backup fällig? `last` = letztes automatisches Backup. */
declare function isBackupDue(s: BackupSchedule, last: Date | null, now?: Date): boolean;
/** Teilbereiche für modulbezogene Backups und selektive Wiederherstellung (Tabellen in Prisma-Namen). */
declare const BACKUP_MODULE_GROUPS: readonly [{
    readonly key: "settings";
    readonly label: "Einstellungen & Konfiguration";
    readonly tables: readonly ["SystemSetting"];
}, {
    readonly key: "help";
    readonly label: "Hilfe-Center";
    readonly tables: readonly ["HelpCategory", "HelpArticle", "HelpArticleRevision"];
}, {
    readonly key: "org";
    readonly label: "Organigramm";
    readonly tables: readonly ["OrgUnit", "OrgAssignment"];
}, {
    readonly key: "learning";
    readonly label: "Lernmaterialien";
    readonly tables: readonly ["HrLearningMaterial"];
}, {
    readonly key: "practical";
    readonly label: "Praktische Prüfungen";
    readonly tables: readonly ["HrPracticalExam", "HrPracticalAssessment"];
}, {
    readonly key: "permissions";
    readonly label: "Rollen & Rechte";
    readonly tables: readonly ["Role", "Permission", "RolePermission", "UserRole", "UserPermissionOverride", "Group", "GroupRole", "GroupMember", "DiscordRoleMapping"];
}, {
    readonly key: "personnel";
    readonly label: "Personal (Personalakten, Ausbildung, Prüfungen, Qualifikationen)";
    readonly tables: readonly ["Personnel", "PersonnelRecord", "PersonnelRecordRevision", "PersonnelDocument", "PersonnelQualification", "QualificationDefinition", "HrRank", "HrRequest", "HrTraining", "HrTrainingProgress", "HrExam", "HrExamAttempt", "HrTrainingSession"];
}, {
    readonly key: "support";
    readonly label: "Support-Tickets";
    readonly tables: readonly ["SupportTicket", "TicketMessage", "TicketNote", "TicketLog", "TicketAccess", "TicketRating", "TicketTranscript"];
}];
type BackupModuleKey = (typeof BACKUP_MODULE_GROUPS)[number]['key'];
/** Konfigurations-Backup: Einstellungen, Rollen/Rechte, Module, Server – ohne Fachdaten. */
declare const BACKUP_CONFIG_TABLES: readonly string[];

/**
 * Verwaltungsmodule (Erweiterungspaket 3.0): Schichtplanung, Kalender, Besprechungen, Ankündigungen, Dokumente,
 * zentrale Benachrichtigungen und Statistiken. Hier liegen nur Konstanten und reine Funktionen (ohne Datenbank),
 * damit API, Bot und Dashboard dieselben Regeln verwenden und sie einzeln getestet werden können.
 */
declare const ORG_TIME_ZONE = "Europe/Berlin";
/** Lokale Bestandteile eines Zeitpunkts in einer Zeitzone (Monat 1–12, Wochentag 1 = Montag … 7 = Sonntag). */
declare function localParts(at: Date, timeZone?: string): {
    y: number;
    m: number;
    d: number;
    h: number;
    min: number;
    wd: number;
};
/**
 * Lokale Wanduhrzeit (y, m, d, h, min) in `timeZone` → UTC-Zeitpunkt. Berücksichtigt Sommer-/Winterzeit; Tagesüberlauf (d = 32) ist erlaubt.
 * Bei der übersprungenen Stunde (Umstellung im Frühjahr) wird die Zeit eine Stunde später genommen.
 */
declare function zonedTime(y: number, m: number, d: number, h: number, min: number, timeZone?: string): Date;
/** Lokales Datum `YYYY-MM-DD` eines Zeitpunkts. */
declare const localDate: (at: Date, timeZone?: string) => string;
/** Überschneiden sich zwei Zeiträume [aStart, aEnd) und [bStart, bEnd)? Berührung an der Grenze zählt nicht. */
declare const overlaps: (aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) => boolean;
declare const RECURRENCE_FREQS: readonly ["DAILY", "WEEKLY", "BIWEEKLY", "MONTHLY"];
type RecurrenceFreq = (typeof RECURRENCE_FREQS)[number];
interface RecurrenceRule {
    freq: RecurrenceFreq; /** Anzahl Termine inklusive des ersten (1–52) */
    count: number;
}
/** Höchstzahl Wiederholungen je Serie – schützt vor versehentlich riesigen Serien. */
declare const MAX_OCCURRENCES = 52;
/**
 * Termine einer Serie. Die lokale Uhrzeit bleibt gleich (18:00 bleibt 18:00, auch über die Zeitumstellung);
 * die Dauer bleibt in Minuten gleich. Monatlich: gleicher Tag im Monat, fehlt er (31.), wird der Monat übersprungen.
 */
declare function expandRecurrence(startsAt: Date, endsAt: Date, rule: RecurrenceRule, timeZone?: string): {
    startsAt: Date;
    endsAt: Date;
}[];
declare const PLANNED_SHIFT_STATUSES: readonly ["DRAFT", "PUBLISHED", "CANCELLED", "COMPLETED"];
type PlannedShiftStatus = (typeof PLANNED_SHIFT_STATUSES)[number];
declare const PLANNED_SHIFT_STATUS_LABEL: Record<PlannedShiftStatus, string>;
/** Besetzungsstand einer Schicht. */
declare function coverage(assigned: number, min: number, max: number | null): {
    assigned: number;
    min: number;
    max: number | null;
    state: "UNDER" | "OK" | "FULL";
    missing: number;
    free: number | null;
};
/**
 * Abgleich Leitstelle: geplante Besetzung ↔ tatsächlicher Dienststatus. Abwesende (genehmigte Abmeldung) erscheinen
 * getrennt – ohne Grund. Jede Person landet genau in einer Gruppe.
 */
declare function compareStaffing(planned: readonly string[], onDuty: readonly string[], absent?: readonly string[]): {
    plannedPresent: string[];
    plannedMissing: string[];
    plannedAbsent: string[];
    unplannedPresent: string[];
};
declare const EVENT_CATEGORIES: readonly ["MEETING", "TRAINING", "EXAM", "SHIFT", "EVENT", "INTERNAL", "DEADLINE"];
type EventCategory = (typeof EVENT_CATEGORIES)[number];
declare const EVENT_CATEGORY_LABEL: Record<EventCategory, string>;
declare const EVENT_STATUSES: readonly ["SCHEDULED", "CANCELLED", "DONE"];
/** Teilnahme: INVITED (zugewiesen), ACCEPTED (zugesagt), DECLINED (abgesagt), EXCUSED (Abwesenheit gemeldet); nach dem Termin ATTENDED/ABSENT. */
declare const PARTICIPANT_STATUSES: readonly ["INVITED", "ACCEPTED", "DECLINED", "EXCUSED", "ATTENDED", "ABSENT"];
type ParticipantStatus = (typeof PARTICIPANT_STATUSES)[number];
declare const PARTICIPANT_STATUS_LABEL: Record<ParticipantStatus, string>;
/** Erlaubte Erinnerungszeitpunkte in Minuten vor Beginn. */
declare const REMINDER_CHOICES: readonly [10, 15, 30, 60, 120, 1440, 2880, 10080];
declare const MEETING_TASK_STATUSES: readonly ["OPEN", "DONE", "CANCELLED"];
/**
 * Welche Erinnerungen sind jetzt fällig? `sent` = bereits verschickte Vorlaufzeiten. Eine Erinnerung, die beim Neustart
 * verpasst wurde, kommt noch, solange der Termin nicht begonnen hat – aber nur die jeweils kürzeste (keine Flut).
 */
declare function dueReminders(startsAt: Date, minutesBefore: readonly number[], sent: readonly number[], now?: Date): number[];
/** Alle fälligen (inkl. übersprungener längerer) – zum Markieren als erledigt, damit sie nicht später noch einzeln kommen. */
declare const passedReminders: (startsAt: Date, minutesBefore: readonly number[], sent: readonly number[], now?: Date) => number[];
/** Darf sich jemand (noch) an-/abmelden? */
declare function canRespond(e: {
    status: string;
    startsAt: Date;
    maxParticipants: number | null;
}, accepted: number, already: boolean, now?: Date): string | null;
declare const ANNOUNCEMENT_TYPES: readonly ["GENERAL", "DIRECTIVE", "TRAINING", "MEETING", "MAINTENANCE", "SYSTEM"];
type AnnouncementType = (typeof ANNOUNCEMENT_TYPES)[number];
declare const ANNOUNCEMENT_TYPE_INFO: Record<AnnouncementType, {
    label: string;
    color: string;
    emoji: string;
}>;
declare const ANNOUNCEMENT_STATUSES: readonly ["DRAFT", "SCHEDULED", "PUBLISHED", "RETRACTED", "FAILED"];
declare const ANNOUNCEMENT_RECURRENCE: readonly ["NONE", "DAILY", "WEEKLY", "MONTHLY"];
/** Höchstens so viele Rollen dürfen in einer Ankündigung erwähnt (gepingt) werden. @everyone/@here sind nie möglich. */
declare const MAX_MENTION_ROLES = 3;
interface AnnouncementContent {
    title: string;
    description: string;
    color?: string | null;
    imageUrl?: string | null;
    thumbnailUrl?: string | null;
    footer?: string | null;
    timestamp?: boolean;
    fields?: {
        name: string;
        value: string;
        inline?: boolean;
    }[];
    links?: {
        label: string;
        url: string;
    }[];
}
/**
 * Discord-Nachricht einer Ankündigung (gleiches Format wie der Embed Builder/`message.post`). Erwähnt werden nur
 * die ausdrücklich gewählten Rollen (höchstens `MAX_MENTION_ROLES`), nie @everyone/@here – Text wird entschärft.
 */
declare function announcementMessage(type: AnnouncementType, c: AnnouncementContent, mentionRoleIds?: readonly string[], opts?: {
    retracted?: boolean;
}): {
    buttons?: {
        id: string;
        label: string;
        style: "secondary";
        url: string;
    }[] | undefined;
    embeds: {
        timestamp?: string | undefined;
        footer: string;
        fields?: {
            name: string;
            value: string;
            inline: boolean;
        }[] | undefined;
        thumbnail?: string | undefined;
        image?: string | undefined;
        title: string;
        description: string;
        color: number;
    }[];
    content?: string | undefined;
    mentionRoles?: string[] | undefined;
};
/** Nächster Termin einer wiederkehrenden Ankündigung (gleiche lokale Uhrzeit). */
declare function nextRecurrence(from: Date, recurrence: (typeof ANNOUNCEMENT_RECURRENCE)[number], timeZone?: string): Date | null;
declare const DOCUMENT_CATEGORIES: readonly ["DIRECTIVE", "RULES", "TRAINING", "EXAM", "DISPATCH", "POLICY", "TEMPLATE", "OTHER"];
type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];
declare const DOCUMENT_CATEGORY_LABEL: Record<DocumentCategory, string>;
/** Zugriffsgruppe: ALL = alle mit documents.view, ROLES = nur bestimmte Rollen (+ Verwalter), CONFIDENTIAL = nur documents.confidential. */
declare const DOCUMENT_ACCESS: readonly ["ALL", "ROLES", "CONFIDENTIAL"];
type DocumentAccess = (typeof DOCUMENT_ACCESS)[number];
/** Erlaubte Dateitypen für Dokumente (Inhalt wird zusätzlich per Signatur geprüft und nie ausgeführt). */
declare const DOCUMENT_MIME_TYPES: readonly ["application/pdf", "text/plain", "image/png", "image/jpeg", "image/webp"];
declare const DOCUMENT_MAX_BYTES: number;
/** Darf jemand ein Dokument sehen? `manage` = documents.manage, `confidential` = documents.confidential. */
declare function canSeeDocument(d: {
    access: string;
    roleIds: readonly string[];
    status: string;
}, u: {
    view: boolean;
    manage: boolean;
    confidential: boolean;
    roleIds: readonly string[];
}): boolean;
type NotificationChannel = 'dashboard' | 'discord' | 'mdt' | 'cad';
interface NotificationEventDef {
    key: string;
    label: string;
    group: string; /** Wichtig = auch im MDT/in der Leitstelle sichtbar */
    important?: boolean;
    channels: NotificationChannel[]; /** Darf Discord-DM bekommen (sofern der Benutzer zustimmt) */
    dm?: boolean;
}
/** Ereigniskatalog: einheitliche Schlüssel für alle vier Anwendungen. */
declare const NOTIFICATION_EVENTS: readonly NotificationEventDef[];
declare const notificationEvent: (key: string) => NotificationEventDef | undefined;
/** Persönliche Einstellungen (UserSettings.preferences.notifications). Fehlende Werte = Standard. */
interface NotificationPrefs {
    muted?: string[];
    important?: string[];
    dm?: boolean;
    dmEvents?: string[];
    reminders?: boolean;
}
/**
 * Zustellung je Empfänger: Dashboard (gespeichert, außer stummgeschaltet), DM nur mit Zustimmung (`dm: true`) und nur
 * für DM-fähige Ereignisse; `dmEvents` schränkt weiter ein. Erinnerungen lassen sich insgesamt abschalten.
 */
declare function deliveryFor(eventKey: string, prefs: NotificationPrefs | null | undefined): {
    store: boolean;
    dm: boolean;
    important: boolean;
};
declare const STAT_PERIODS: readonly ["today", "week", "month", "year", "custom"];
type StatPeriod = (typeof STAT_PERIODS)[number];
/** Zeitraum (lokale Tage) → [from, to). Woche beginnt Montag. `custom`: from/to als YYYY-MM-DD (to inklusive). */
declare function periodRange(period: StatPeriod, now?: Date, custom?: {
    from?: string;
    to?: string;
}, timeZone?: string): {
    from: Date;
    to: Date;
};
/** Minuten einer Sitzung innerhalb [from, to) (laufende Sitzungen bis `now`). */
declare function minutesWithin(startedAt: Date, endedAt: Date | null, from: Date, to: Date, now?: Date): number;
/**
 * Ranglisten-Kennzahlen: nur Zählwerte aus gespeicherten Daten, keine Bewertung von Qualität oder Leistung.
 * `perm`: zusätzlich nötiges Fachrecht, damit sensible Bereiche nicht über die Rangliste sichtbar werden.
 */
declare const LEADERBOARD_METRICS: readonly [{
    readonly key: "dutyMinutes";
    readonly label: "Dienstzeit";
    readonly unit: "Minuten";
}, {
    readonly key: "trainings";
    readonly label: "Abgeschlossene Ausbildungen";
    readonly unit: "Ausbildungen";
}, {
    readonly key: "dutyReports";
    readonly label: "Dienstberichte";
    readonly unit: "Berichte";
}, {
    readonly key: "tickets";
    readonly label: "Ticketbearbeitungen";
    readonly unit: "Tickets";
}, {
    readonly key: "meetings";
    readonly label: "Besprechungsteilnahmen";
    readonly unit: "Teilnahmen";
}];
type LeaderboardMetric = (typeof LEADERBOARD_METRICS)[number]['key'];
/** Rangliste mit gleichen Plätzen bei Gleichstand (1, 2, 2, 4). Nullwerte erscheinen nicht. */
declare function rankRows<T extends {
    value: number;
}>(rows: readonly T[], limit?: number): (T & {
    place: number;
})[];
/** CSV mit Semikolon (Excel, deutsch); Formeln werden entschärft (CSV-Injection). */
declare function toCsv(header: readonly string[], rows: readonly (readonly (string | number | null | undefined)[])[]): string;

/**
 * Automatischer Qualitätsprüfer für Berichte, Fahndungen und Einsätze. Reine Regeln ohne Datenbank: der Server lädt die
 * Datensätze und übergibt sie hier. Die Regeln melden nur, was fehlt oder sich widerspricht – sie ergänzen nie Inhalte und
 * ändern nichts. Korrigieren muss immer ein Mensch.
 */
declare const QUALITY_TARGETS: readonly ["REPORT", "WANTED", "INCIDENT"];
type QualityTarget = (typeof QUALITY_TARGETS)[number];
declare const QUALITY_TARGET_LABEL: Record<QualityTarget, string>;
interface QualityFinding {
    /** stabiler Schlüssel der Regel (für Ausnahmen), z. B. `report.incident_missing` */
    code: string;
    level: 'ERROR' | 'WARNING';
    /** betroffenes Feld (für die Markierung im Formular) */
    field: string;
    message: string;
    /** konkreter Korrekturhinweis */
    hint: string;
}
declare const qualityConfigSchema: z.ZodObject<{
    /** Bericht erst einreichen, wenn keine Fehler (ohne dokumentierte Ausnahme) offen sind */
    enforceReportSubmit: z.ZodDefault<z.ZodBoolean>;
    /** Einsatz erst abschließen, wenn keine Fehler (ohne dokumentierte Ausnahme) offen sind */
    enforceIncidentClose: z.ZodDefault<z.ZodBoolean>;
    /** Mindestlänge des Berichtstexts (Zeichen) – kürzer = Warnung */
    reportMinLength: z.ZodDefault<z.ZodNumber>;
    /** Berichtsarten, die eine Einsatznummer brauchen */
    reportTypesRequiringIncident: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    /** Mindestlänge der Fahndungsbeschreibung (Zeichen) – kürzer = Warnung */
    wantedMinDescription: z.ZodDefault<z.ZodNumber>;
    /** Abgeschlossener Einsatz ohne Bericht: aus, Warnung oder Fehler */
    incidentReportRequired: z.ZodDefault<z.ZodEnum<["OFF", "WARNING", "ERROR"]>>;
    /** Entwurf gilt nach so vielen Stunden als liegen geblieben (0 = aus) */
    staleDraftHours: z.ZodDefault<z.ZodNumber>;
    /** Offener Einsatz ohne Änderung nach so vielen Stunden (0 = aus) */
    staleIncidentHours: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    enforceReportSubmit: boolean;
    enforceIncidentClose: boolean;
    reportMinLength: number;
    reportTypesRequiringIncident: string[];
    wantedMinDescription: number;
    incidentReportRequired: "ERROR" | "WARNING" | "OFF";
    staleDraftHours: number;
    staleIncidentHours: number;
}, {
    enforceReportSubmit?: boolean | undefined;
    enforceIncidentClose?: boolean | undefined;
    reportMinLength?: number | undefined;
    reportTypesRequiringIncident?: string[] | undefined;
    wantedMinDescription?: number | undefined;
    incidentReportRequired?: "ERROR" | "WARNING" | "OFF" | undefined;
    staleDraftHours?: number | undefined;
    staleIncidentHours?: number | undefined;
}>;
type QualityConfig = z.infer<typeof qualityConfigSchema>;
/** Uhrzeit-Spannen, deren Ende vor dem Beginn liegt (mögliche Verwechslung – oder über Mitternacht). */
declare function contradictoryTimeSpans(text: string): string[];
/** Einsatznummern im Text (Präfix-Jahr-Nummer, z. B. E-2026-00421). */
declare const incidentNumbersIn: (text: string, prefix?: string) => string[];
interface ReportInput {
    type: string;
    title: string;
    body: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    incidentId: string | null;
    /** verknüpfter Einsatz; `null` = Verknüpfung zeigt ins Leere (gelöscht, anderer Server) */
    incident: {
        number: string;
        createdAt: Date;
        closedAt: Date | null;
    } | null;
    /** im Text genannte Einsatznummern, die es nicht gibt */
    unknownNumbers: string[];
}
declare function checkReport(r: ReportInput, cfg: QualityConfig, now?: Date): QualityFinding[];
interface WantedInput {
    reason: string;
    description: string | null;
    priority: string;
    status: string;
    createdAt: Date;
    expiresAt: Date | null;
    personId: string | null;
    vehicleId: string | null;
    /** verknüpfte Person; `null` = Verknüpfung zeigt ins Leere */
    person: {
        robloxUserId: string | null;
    } | null;
    vehicle: {
        plate: string;
    } | null;
}
declare function checkWanted(w: WantedInput, cfg: QualityConfig, now?: Date): QualityFinding[];
interface IncidentInput {
    number: string | null;
    title: string;
    description: string | null;
    location: string | null;
    type: string | null;
    priority: string;
    status: string;
    closed: boolean;
    createdAt: Date;
    updatedAt: Date;
    closedAt: Date | null;
    mapX: number | null;
    mapZ: number | null;
    /** Einheiten, die je zugewiesen waren */
    unitsEver: number;
    /** Berichte, die auf den Einsatz verweisen */
    reports: number;
}
declare function checkIncident(i: IncidentInput, cfg: QualityConfig, now?: Date): QualityFinding[];
/** Ergebnis mit dokumentierten Ausnahmen: Fehler mit Ausnahme blockieren nicht mehr, bleiben aber sichtbar. */
declare function splitFindings<E extends {
    code: string;
}>(findings: QualityFinding[], exceptions: E[]): {
    errors: QualityFinding[];
    warnings: QualityFinding[];
    excepted: {
        exception: E;
        /** stabiler Schlüssel der Regel (für Ausnahmen), z. B. `report.incident_missing` */
        code: string;
        level: "ERROR" | "WARNING";
        /** betroffenes Feld (für die Markierung im Formular) */
        field: string;
        message: string;
        /** konkreter Korrekturhinweis */
        hint: string;
    }[];
    ok: boolean;
};

interface Span {
    start: Date;
    end: Date;
}
type Confidence = 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
declare const CONFIDENCE_LABEL: Record<Confidence, string>;
/** Aussagekraft nach Anzahl Wochen mit Daten und Anzahl Einzelwerte. */
declare function confidenceFor(weeksWithData: number, samples: number): {
    level: Confidence;
    reason: string;
};
/**
 * Durchschnittliche Besetzung je Wochentag (0 = Montag) und Stunde (lokale Zeit): Summe der Dienstminuten in diesem
 * Zeitfenster ÷ (60 × Anzahl dieser Wochentag-Stunden im Zeitraum). `samples` = Anzahl der Stunden-Fenster im Zeitraum.
 */
declare function staffingHeatmap(spans: Span[], from: Date, to: Date, timeZone?: string): {
    avg: (number | null)[][];
    slots: number[][];
};
/** Lineare Regression über gleichmäßig verteilte Werte (Index = Zeit). */
declare function linearTrend(values: number[]): {
    slope: number;
    intercept: number;
    r2: number;
} | null;
/**
 * Schätzung der nächsten `steps` Werte: Mittel der letzten Werte plus Trend (nie negativ). Ohne mindestens 3 Werte keine Schätzung.
 * `range` = einfache Unsicherheit (± Standardabweichung der letzten Werte).
 */
declare function estimateNext(values: number[], steps?: number): {
    value: number;
    low: number;
    high: number;
}[] | null;
/** Auffällige Veränderungen: Werte, die mehr als `z` Standardabweichungen vom Mittel der vorherigen Werte abweichen (mind. 4 Vorwerte). */
declare function anomalies(series: {
    label: string;
    value: number;
}[], z?: number): {
    label: string;
    value: number;
    expected: number;
    direction: "up" | "down";
}[];
/**
 * Zeitfenster mit geringer Besetzung: Stunden, in denen im Mittel weniger als `minStaff` Beamte im Dienst waren,
 * zusammengefasst zu zusammenhängenden Blöcken je Wochentag. Fenster ohne Messung (kein Zeitraum) werden nicht gemeldet.
 */
declare function lowStaffingWindows(avg: (number | null)[][], minStaff: number): {
    weekday: number;
    day: string;
    from: number;
    to: number;
    avg: number;
}[];

/**
 * Intelligente Vorgangsverknüpfung: ein Vorgang (eindeutige Vorgangsnummer) bündelt Datensätze aus den bestehenden Modulen.
 * Verknüpft wird nur ausdrücklich (durch eine berechtigte Person) – nie automatisch über ähnliche Namen.
 */
declare const CASE_LINK_TYPES: readonly ["INCIDENT", "CALL", "REPORT", "WANTED", "PERSON", "VEHICLE", "TICKET", "COMPLAINT", "UNIT", "OFFICER", "HR_REQUEST", "PERSONNEL_RECORD"];
type CaseLinkType = (typeof CASE_LINK_TYPES)[number];
declare const CASE_LINK_LABEL: Record<CaseLinkType, string>;
/** Recht, das zum Ansehen der Details eines verknüpften Datensatzes nötig ist (ohne Recht: nur „Verknüpfung vorhanden“). */
declare const CASE_LINK_VIEW_PERMISSION: Record<CaseLinkType, string>;
/** Rolle eines Datensatzes im Vorgang (frei wählbar, Vorschläge). */
declare const CASE_LINK_ROLES: readonly ["BETEILIGT", "TATVERDÄCHTIG", "ZEUGE", "GESCHÄDIGT", "EINGESETZT", "BEZUG"];
declare const CASE_STATUSES: readonly ["OPEN", "IN_PROGRESS", "CLOSED"];
type CaseStatus = (typeof CASE_STATUSES)[number];
declare const CASE_STATUS_LABEL: Record<CaseStatus, string>;
/** Ähnlichkeit zweier Titel (Jaccard über Wörter ab 3 Zeichen) – nur für VORSCHLÄGE, nie für automatisches Zusammenführen. */
declare function titleSimilarity(a: string, b: string): number;

export { ACCESS_AREAS, ACCESS_LEVELS, ACCESS_LEVEL_LABEL, AI_CHECK_HINT, AI_CHECK_LEVEL_LABEL, AI_PROVIDERS, AI_PROVIDER_LABEL, AI_REVIEW_CRITERIA, AI_REVIEW_DISCLAIMER, AI_REVIEW_OVERALL, AI_REVIEW_OVERALL_LABEL, AI_REVIEW_RATINGS, AI_REVIEW_RATING_LABEL, AI_REVIEW_RECOMMENDATIONS, AI_REVIEW_RECOMMENDATION_LABEL, AI_REVIEW_RESPONSE_SCHEMA, AI_REVIEW_SYSTEM_PROMPT, AI_REVIEW_VIA_LABEL, ALL_PERMISSIONS, ANNOUNCEMENT_RECURRENCE, ANNOUNCEMENT_STATUSES, ANNOUNCEMENT_TYPES, ANNOUNCEMENT_TYPE_INFO, APPLICATION_STATUSES, APPLICATION_TRANSITIONS, APPLICATION_VARIABLES, AREA_PERMISSIONS, AUTOMATION_KEYS, AUTOMATION_LABELS, AUTOMATION_SOURCES, type AccessArea, type AccessLevel, type AccessLevelState, type AiCheckAnswer, type AiCheckLevel, type AiCheckResult, type AiProviderName, type AiReviewCriterion, type AiReviewInput, type AiReviewOverall, type AiReviewPrompt, type AiReviewRating, type AiReviewRecommendation, type AiReviewResult, type AiReviewSettings, type AiReviewState, type AiReviewStatus, type AiReviewVia, type AiReviewView, type AnnouncementContent, type AnnouncementType, type AnswerCheck, type ApplicationPanelConfig, type ApplicationPanelKind, type ApplicationPanelParts, type ApplicationStatus, type ApplicationVars, type AutomationSource, BACKUP_CONFIG_TABLES, BACKUP_FREQUENCIES, BACKUP_MODULE_GROUPS, BACKUP_PARTS, BACKUP_PART_LABEL, BACKUP_SCOPES, BACKUP_SCOPE_LABEL, BOT_COMMAND_MODULES, type BackupChannel, type BackupConfig, type BackupFrequency, type BackupModuleKey, type BackupOverwrite, type BackupPart, type BackupRestoreResult, type BackupRole, type BackupSchedule, type BackupScope, type BackupSettings, type ButtonStyleName, CAD_EVENTS, CAD_EVENT_LABELS, CAD_EVENT_SEND_TYPE, CAD_FEEDBACK, CAD_FEEDBACK_KEYS, CAD_LINK_ACTIONS, CAD_LINK_LABELS, CAD_LINK_SEND_TYPES, CAD_WIDGETS, CAD_WIDGET_LABELS, CAPACITY_ACTIONS, CASE_LINK_LABEL, CASE_LINK_ROLES, CASE_LINK_TYPES, CASE_LINK_VIEW_PERMISSION, CASE_STATUSES, CASE_STATUS_LABEL, CLAIM_MODES, CLOSE_REASON_MODES, CLOSE_REASON_SOURCES, CLOSE_REQUEST_APPROVERS, COMPLAINT_STATUSES, COMPLAINT_TRANSITIONS, CONFIDENCE_LABEL, type CadConfig, type CadEvent, type CadFeedbackKey, type CadField, type CadLayer, type CadMapConfig, type CadMarkerStyle, type CadOption, type CadRoute, type CadStatusOption, type CadUnitType, type CallCalibration, type CallCalibrationPair, type CapacityAction, type CaseLinkType, type CaseStatus, type ClaimMode, type CloseReasonMode, type CloseReasonSource, type CloseRequestApprovers, type ComplaintStatus, type ComponentButton, type ComponentSelect, type Confidence, DEFAULT_APPLICATION_MESSAGES, DEFAULT_AUTOMATION, DEFAULT_CAD_CONFIG, DEFAULT_DANGER_CONFIG, DEFAULT_FLEET_CONFIG, DEFAULT_FREE_LIMITS, DEFAULT_HR_CONFIG, DEFAULT_MDT_CONFIG, DEFAULT_PREMIUM_CONFIG, DEFAULT_RADIO_ROLE_RULES, DEFAULT_TICKET_REF_PREFIX, DEFAULT_TIME_ZONE, DEFAULT_VERIFY_CONFIG, DEFAULT_WELCOME_CONFIG, DISCORD_LIMITS, DISPATCH_STATUSES, DISPATCH_TRANSITIONS, DN_STATUSES, DN_STATUS_LABEL, DN_VARIABLES, DOCUMENT_ACCESS, DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_LABEL, DOCUMENT_MAX_BYTES, DOCUMENT_MIME_TYPES, DRIVER_HINT, DRIVER_STATES, DUTY_STATUSES, type DangerConfig, type DangerLevelDef, type DiscordBackupData, type DiscordMessageJson, type DiscordMessagePayload, type DispatchStatus, type DnSettings, type DnStatus, type DocumentAccess, type DocumentCategory, type DrawRule, type DriverState, type DutySpan, type DutyStatus, ERLC_BUILTIN_MAP, ERLC_DEFAULT_BLOCKED, ERLC_DEFAULT_CRITICAL, ERLC_FEATURES, ERLC_FEATURE_LABELS, ERLC_MAP_SIZE, ERLC_POLL_OPTIONS, ERLC_POSTALS, ERLC_STATUSES, ERLC_STATUS_LABEL, EVENT_CATEGORIES, EVENT_CATEGORY_LABEL, EVENT_STATUSES, EXAM_ATTEMPT_STATUSES, EXAM_ATTEMPT_STATUS_LABEL, EXAM_CASE_KINDS, EXAM_CASE_KIND_LABEL, EXAM_CASE_TEMPLATES, EXAM_DIFFICULTIES, EXAM_DIFFICULTY_LABEL, EXAM_EXPORT_FORMAT, EXAM_LAYOUTS, EXAM_LAYOUT_LABEL, EXAM_QUESTION_TYPES, EXAM_QUESTION_TYPE_HINT, EXAM_QUESTION_TYPE_LABEL, EXAM_REMOVED_TASKS, EXAM_REVIEW_LABEL, EXAM_REVIEW_MODES, EXAM_SHUFFLE_TYPES, type Effect, type EmbedSpec, type ErlcFeature, type ErlcStatus, type EventCategory, type ExamAttemptStatus, type ExamCaseKind, type ExamDifficulty, type ExamInput, type ExamLayout, type ExamQuestionType, type ExamReviewMode, FORM_FIELDS_PER_MODAL, FORM_FILE_TYPES, FORM_MAX_FILE_BYTES, FORM_PANEL_VARIABLES, FORM_QUESTION_TYPES, type Field, type FleetConfig, type FleetInternalInput, type FleetModelInput, type FormAnswer, type FormField, type FormFile, type FormModalField, type FormModalSpec, type FormOption, type FormOptions, type FormPanel, type FormQuestionType, type FormRawValue, type FromJsonOptions, HELP_ARTICLE_KINDS, HELP_ARTICLE_KIND_LABEL, HELP_ARTICLE_STATUSES, HELP_ARTICLE_STATUS_LABEL, HR_EVENTS, HR_EVENT_LABEL, type HelpArticleInput, type HrConfig, type HrEvent, type IncidentInput, type InfoOption, type InfoPanel, InvalidTransitionError, JOIN_LOG_TOLERANCE_MS, type JsonError, type JsonParseResult, LEADERBOARD_METRICS, LEARNING_KINDS, LEARNING_KIND_LABEL, LEGACY_DANGER, LOAD_DOT, LOAD_LABEL, LOAD_WARN_RATIO, LOCKOUT_CRITICAL, LOG_CATEGORIES, LOG_DEFAULT_OFF, LOG_TYPES, type LeaderboardMetric, type LearningMaterialInput, type LoadLevel, type LogCategoryKey, type LoggingConfig, MAX_FORM_OPTIONS, MAX_FORM_QUESTIONS, MAX_MENTION_ROLES, MAX_OCCURRENCES, MB_BUTTON_STYLES, MB_DEFAULT_CATEGORIES, MB_EXAMPLE_TEMPLATES, MB_LIMITS, MB_TEMPLATE_EXPORT_FORMAT, MEETING_TASK_STATUSES, MODULES, MODULE_KEYS, MUSIC_TRACKS, type MbAction, type MbButton, type MbButtonStyle, type MbChannelBotPerms, type MbDocumentData, type MbEmbed, type MbExampleTemplate, type MbField, type MbInteractive, type MbIssue, type MbJsonIssue, type MbJsonResult, type MbMessage, type MbRow, type MbSelectOption, type MbTemplateExport, type MbValidateOptions, type MdtConfig, type MessageSpec, type ModuleDef, type ModuleKey, NOTIFICATION_EVENTS, NO_TICKET_BUTTON, type NotificationChannel, type NotificationEventDef, type NotificationPrefs, OFF_MODULES, ORG_TIME_ZONE, ORG_UNIT_KINDS, ORG_UNIT_KIND_LABEL, type OrgNodeLike, type OrgTree, type OrgUnitInput, type OrgUnitKind, PARTICIPANT_STATUSES, PARTICIPANT_STATUS_LABEL, PERIOD_LABEL, PERMISSION_CATALOG, PERSONNEL_DOCUMENT_KINDS, PERSONNEL_DOCUMENT_KIND_LABEL, PERSONNEL_NOTE_CATEGORIES, PLANNED_SHIFT_STATUSES, PLANNED_SHIFT_STATUS_LABEL, POLICE_APPLICATION_KEY, POSITION_HINT, PREMIUM_ELIGIBLE_MODULES, PREMIUM_EXTRAS, PREMIUM_EXTRA_KEYS, PREMIUM_FOOTER, PREMIUM_INFO_MAX, PREMIUM_LIMIT_LABEL, PREMIUM_MAX_CODES_PER_BATCH, PREMIUM_MAX_DAYS, PRIORITIES, PRIORITY_LABEL, PROFILE_FIELDS, PROFILE_FIELD_LABEL, PROFILE_SECTIONS, PROFILE_SECTION_LABEL, type PanelUnit, type ParticipantStatus, type PermissionContext, type PermissionGrant, type PermissionKey, type PersonDetails, type PlannedShiftStatus, type PostalCalibration, type PostalSample, type PracticalCriterion, type PracticalExamInput, type PracticalScores, type PremiumConfig, type PremiumExtraKey, type PremiumFreeLimits, type PremiumGrant, type PresenceRow, type Priority, type ProfileSection, type PromotionCheck, QUALIFICATION_SOURCES, QUALIFICATION_SOURCE_LABEL, QUALIFICATION_STATUSES, QUALIFICATION_STATUS_LABEL, QUALITY_TARGETS, QUALITY_TARGET_LABEL, QUESTION_TYPES, type QualificationDefInput, type QualificationSource, type QualificationStatus, type QualityConfig, type QualityFinding, type QualityTarget, type Question, type QuestionType, RADIO_CSV_COLUMNS, RADIO_GRANT_SOURCES, RADIO_GRANT_SOURCE_LABEL, RADIO_GRANT_STATUSES, RADIO_GRANT_STATUS_LABEL, RATING_SCALE_MAX, RATING_SCALE_MIN, RECURRENCE_FREQS, REMINDER_CHOICES, REMINDER_MAX_MS, REMINDER_MAX_PENDING, REMINDER_MIN_MS, REMINDER_SNOOZE, REMINDER_SNOOZE_MINUTES, REMINDER_TEXT_MAX, REPORT_FIELD_TYPES, REPORT_STATUSES, REPORT_STATUS_LABEL, REPORT_TRANSITIONS, REPORT_TYPES, REQUEST_STATUSES, REQUEST_STATUS_DEFAULT, REQUIREMENT_LABEL, REQUIREMENT_TYPES, ROBLOX_NAME, ROBLOX_VERIFICATION_STATUSES, type RadioGrantSource, type RadioGrantState, type RadioGrantStatus, type RadioRoleRules, type RangeInput, type RankInput, type RecurrenceFreq, type RecurrenceRule, type ReportField, type ReportInput, type ReportStatus, type ReportTemplate, type ReportType, type ReportView, type RequestStatus, type Requirement, type RequirementResult, type RequirementType, type Resolution, type ResolutionSource, type RobloxVerificationStatus, type RoleSyncAction, type RoleSyncGrant, type RubricItem, STATUS_KINDS, STATUS_LABEL, STAT_PERIODS, type SlaInput, type Span, type StaffList, type StaffMember, type StatPeriod, type StatusChangeVia, type StatusKind, type StatusRef, type SupportTime, TICKET_ACTIONS, TICKET_ACTION_KEYS, TICKET_PLACEHOLDERS, TICKET_STATUSES, TICKET_STATUS_KEYS, TICKET_TRANSITIONS, type TicketAction, type TicketAutomation, type TicketButtonConfig, type TicketEffect, type TicketQuestion, type TicketStatus, type TicketStatusKey, type TicketVars, type TransitionMap, UNIT_STATUSES, type UnitStatus, VERIFY_NICK_VARS, VOICE_CASE_STATUS, type VerifyBind, type VerifyConfig, type VerifyNickVars, type VerifyPanel, type VoiceSupportRoom, WANTED_HIT_STATUSES, WANTED_HIT_STATUS_LABELS, WANTED_MATCH_LABELS, WANTED_MATCH_TYPES, WANTED_STATUSES, WANTED_TRANSITIONS, WARNING_TEMPLATE, WARNING_VARIABLES, WEEKDAYS, WEEK_COUNTED_STATUSES, WEEK_TIMEZONE, WELCOME_VARIABLES, WORKFLOW_ACTION_LABELS, WORKFLOW_OPS, WORKFLOW_OP_LABELS, WORKFLOW_TRIGGERS, type WantedHitStatus, type WantedInput, type WantedMatch, type WantedMatchPlayer, type WantedMatchSubject, type WantedMatchType, type WantedStatus, type WeekSpan, type WelcomeConfig, type WelcomeMember, type WelcomeMessageDef, type WorkflowAction, type WorkflowCondition, type WorkflowOp, type WorkflowTrigger, YES_NO, absenceTypeSchema, accessDiff, accessLevelGrants, accessLevelOf, accountAge, activeFields, ageOf, aiCheck, aiReviewFingerprintSource, aiReviewResultSchema, aiReviewSettingsSchema, announcementMessage, anomalies, applyAccessLevel, applyCallCalibration, applyPanelParts, areaActions, areaGrantsFor, assertTransition, automationActive, awardDefSchema, backupConfigSchema, backupScheduleSchema, buildAiReviewPrompt, buildOrgTree, can, canDelegate, canRespond, canSeeDocument, canTransition, checkAnswer, checkIncident, checkReport, checkStatusChange, checkWanted, cleanReportValues, cloneWithNewIds, closeRequestComplete, commandsForServer, compareStaffing, conditionMatches, confidenceFor, contradictoryTimeSpans, coverage, csvCell, customIdsOf, dangerLevelOf, defaultTicketButtons, deliveryFor, departmentSchema, describeDiscordError, diffPresence, dnSettingsSchema, drawQuestions, drawRuleSchema, dueReminders, dutyTimeText, effectiveAutomation, effectivePermissions, effectiveQualificationStatus, effectiveRadioStatus, embedChars, emptyMbDocument, emptyMbEmbed, emptyMbMessage, estimateNext, examExportSchema, examProblems, examSchema, expandRecurrence, extendPremium, fieldOptions, fieldValue, fillTemplate, fitCallCalibration, fitPostalCalibration, fleetConfigSchema, fleetInternalSchema, fleetModelSchema, formModal, formPanelMessage, formPanelResult, formPanelSchema, formatMinutes, formatReminderDuration, formatServiceNumber, freeFieldKey, gameToPixel, gapAnswers, generatePremiumCode, gradeAnswer, grantMatches, hasErrors, helpArticleSchema, helpCategorySchema, helpSlug, hexColor, hireMappingSchema, hrConfigSchema, hrStatusSchema, incidentNumbersIn, infoOptionEmbed, infoOptionSchema, infoPanelMessage, infoPanelSchema, interactiveComponents, isAnswered, isBackupDue, isCatalogPermission, isDutyTimeField, isHttpUrl, isInputQuestion, isPermissionKey, isPremiumActive, isRadioAuthorized, isRadioRoleOnly, isRemovedExamTask, isRobloxField, isSupportOpen, isTimeZone, isValidEmoji, isValidRobloxUserId, isoWeek, learningMaterialSchema, lineCol, linearTrend, loadLevel, localDate, localMidnight, localParts, localTime, logCategoryOf, logChannelFor, logTypeLabel, loggingConfigSchema, lowStaffingWindows, maskGaps, maskPremiumCode, matchWantedPlayer, matchingBinds, mbActionSchema, mbButtonSchema, mbDocumentDataSchema, mbEmbedSchema, mbFieldSchema, mbFromDiscordJson, mbId, mbMessageSchema, mbParseJsonText, mbRowSchema, mbSelectOptionSchema, mbSummary, mbTemplateExportSchema, mbToDiscordJson, mbToDiscordJsonText, mdtConfigSchema, median, minutesWithin, missingBotPerms, moduleDef, moduleDependencyError, moduleOfPermission, newVoiceRoom, nextRecurrence, nextWeekStart, normalizeField, normalizePremiumCode, normalizeRating, notificationEvent, notifyRuleSchema, onErlcMap, orgAncestors, orgDescendants, orgUnitSchema, orgWouldCycle, overlaps, panelFieldSchema, panelUnits, parseAiReview, parseAutomation, parseBool, parseCsv, parseFormDate, parseJsonWithPosition, parsePlayer, parsePremiumConfig, parseQuestions, parseReminderDuration, parseTicketRef, passedReminders, percentile, periodEnd, periodLabel, periodRange, periodStart, personDetailsSchema, pixelToGame, planFormSteps, playerKey, poiForPlace, policeReportFields, postalMatchRate, postalPosition, practicalCriterionSchema, practicalExamSchema, premiumBlockedExtras, premiumDaysLeft, premiumDurationText, premiumExtraName, premiumLockedModules, qualiPanelParts, qualificationDefSchema, qualityConfigSchema, questionProblems, questionSchema, radioRoleSyncAction, rangeSchema, rankRows, rankSchema, ratingLabel, ratingTone, redactPersonalData, renderApplicationText, renderPanelTemplate, renderStaffList, renderTemplate, renderTicketText, renderVerifyNickname, renderWelcomeText, reportFieldSchema, reportMessage, reportTemplateSchema, requestStatusDefSchema, requirementSchema, resolvePermission, rolesMatch, rubricItemSchema, rubricScore, scorePractical, severitySchema, slaState, splitFindings, splitGaps, staffListSchema, staffSectionSchema, staffingHeatmap, stageSchema, statusLabel, statusPermission, ticketButtonsOf, ticketChannelName, ticketDayKey, ticketNumber, ticketRef, ticketWeekKey, timeZones, titleSimilarity, toCsv, toDiscordPayload, toPartialEmoji, triggerMatches, validateField, validateForm, validateMbDocument, validateMbMessage, verifyActions, weakTopicsOf, weekIso, weekKey, weekLabel, weekStartOf, weekTotals, weekdayHour, withHrDefaults, zonedTime };
