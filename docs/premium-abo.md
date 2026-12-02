# Premium-Abo je Server

Der Bot-Owner kann einzelne Module zu **Premium** machen. Server ohne aktives Premium können diese Module dann nicht nutzen –
weder im Dashboard noch über die API oder per Discord-Befehl. Premium vergibt der Owner direkt oder über **Premium-Codes**,
die Server-Admins selbst einlösen.

> Standard nach dem Update: **Sperre aus**. Bestehende Server verlieren nichts, bis der Owner die Sperre einschaltet.

## Was Premium bringt

**1. Premium-Module** – ganze Module (z. B. CAD-Leitstelle, Embed Builder), die der Owner als Premium markiert.

**2. Premium-Extras** – Funktionen, die es nur mit Premium gibt (einzeln abwählbar, Standard: alle):

| Extra | Ohne Premium | Mit Premium | Wo geprüft |
|---|---|---|---|
| KI-Bewerbungsprüfung | keine KI-Analyse (auch nicht automatisch); Hinweis „nur mit Premium“ | automatisch + manuell | API (`ai-review.service`) |
| Höhere Grenzen | höchstens N Ticket-Panels / Ticket-Arten / Embed-Builder-Vorlagen je Server (Standard 1 / 10 / 10, einstellbar); vorhandene bleiben | unbegrenzt | API (Ticket-Konfiguration, Embed Builder) |
| Eigenes Branding | Bot-Nachrichten mit Standardname/-farben; `/setup` → Allgemein/Farben gesperrt (gespeicherte Werte bleiben) | eigener Name, Logo, Banner, Farben | Bot |
| Bot-Profil je Server | `/botprofil name|avatar` (dieser Server) gesperrt | eigener Name und Profilbild je Server | Bot |
| Server-Sicherungen | `/backup` gesperrt | sichern und wiederherstellen | Bot |
| Ohne Werbe-Hinweis | unter Bot-Antworten steht „Gratis-Version · mit Premium ohne diesen Hinweis · /premium“ | kein Hinweis | Bot |

Der Bot erfährt die fehlenden Extras über `GET /bot/servers/:guildId/modules` (`premiumBlocked`, 60 s zwischengespeichert). Ist das System nicht erreichbar, sperrt der Bot nichts.

## Owner (Owner-Bereich → *Premium*, `/owner/premium`)

| Was | Wie |
|---|---|
| Premium-Sperre an/aus | Aus = alles frei, Premium ist nur ein Abzeichen. An = gewählte Module sind ohne Premium gesperrt. |
| Premium-Module | beliebige Module außer dem Grundsystem (Benutzer, Rollen, Einstellungen bleiben immer frei) |
| Premium-Extras | einzeln an/aus; bei „Höhere Grenzen“ zusätzlich die Grenzen ohne Premium |
| Hinweis + Link | wird Servern ohne Premium angezeigt (Dashboard und `/premium status`) |
| „Läuft bald ab“ | Hinweis im Dashboard / `/premium status` ab N Tagen vor Ablauf (0 = nie) |
| Premium vergeben | je Server: 7/30/90/365 Tage oder dauerhaft; läuft Premium noch, wird ab dem bisherigen Ende verlängert |
| Premium entziehen | sofort; Daten bleiben erhalten |
| Codes erzeugen | 1–50 auf einmal, Laufzeit je Einlösung, Einlösungen je Code (auf verschiedenen Servern), optional nur begrenzt einlösbar, Notiz |
| Codes sperren | gesperrte Codes sind nicht mehr einlösbar; bereits vergebenes Premium bleibt |

Codes haben das Format `PREM-XXXX-XXXX-XXXX` (ohne verwechselbare Zeichen 0/O/1/I/L). Gespeichert wird **nur der SHA-256-Hash**
und die letzten 4 Zeichen – den vollständigen Code sieht der Owner nur direkt nach dem Erzeugen.

Alle Endpunkte unter `/owner/premium` antworten für alle außer dem Bot-Owner mit 404 (wie der übrige Owner-Bereich).

## Server-Admins

- **Dashboard**: *Administration → Server & Module* → Karte **Premium** (Status, Premium-Module, Code einlösen). Gesperrte Module tragen das Abzeichen „Premium nötig“.
- **Discord**: `/premium status` (alle mit verknüpftem Konto) und `/premium einloesen code:` (Recht `modules.manage` auf diesem Server).
  Nach dem Einlösen registriert der Bot die Befehle des Servers sofort neu.
- Einlösen verlängert ab dem bisherigen Ende; ein Code kann je Server nur einmal eingelöst werden. Ist ein Server bereits dauerhaft Premium, wird der Code nicht verbraucht.

## Technik

- Sperre zentral im `AuthorizationService` (`disabledModules` enthält gesperrte Premium-Module, neue Begründung `PREMIUM_REQUIRED`).
  Damit gilt sie überall gleich: API-Rechteprüfung, effektive Rechte/Menü, Befehlsregistrierung des Bots.
- Profil (`/auth/me`) liefert zusätzlich `modulesPremium`; die 403-Seite zeigt dann „Premium nötig“ statt „Modul aus“.
- Logik in `packages/shared/src/premium.ts` (Konfiguration, Ablauf/Verlängerung, Code-Format), API in `apps/api/src/premium/`.
- Einlösen läuft in einer Transaktion mit Sperre je Server; die Nutzung eines Codes wird nur gezählt, solange `uses < maxUses`
  (gleichzeitiges Einlösen auf mehreren Servern überschreitet `maxUses` nie).
- Audit: `premium.config`, `premium.grant`, `premium.revoke`, `premium.codes.create`, `premium.codes.revoke`, `premium.redeem` (auch fehlgeschlagene Versuche).
- Migration `20261206100000_server_premium` ist rein additiv (`ServerPremium`, `PremiumCode`, `PremiumRedemption`); Konfiguration in `SystemSetting` `premium.config`.

## Nicht enthalten

- Keine Zahlungsabwicklung (Stripe, PayPal …): Premium wird vom Owner vergeben oder per Code verteilt, den der Owner z. B. nach einer Zahlung selbst herausgibt.
- Keine Discord-Nachricht bei Ablauf; der Hinweis erscheint im Dashboard und bei `/premium status`.
