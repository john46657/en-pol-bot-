import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { moduleDef, moduleOfPermission } from '@enrp/shared';
import { useAuth } from './lib/auth';
import { AppShell } from './components/AppShell';
import { Forbidden, SkeletonRows } from './components/ui';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ResourcePage } from './components/ResourcePage';
import { RecordPage } from './components/RecordPage';
import { Login } from './pages/Login';
import { Apply } from './pages/Apply';
import { WebApply } from './pages/WebApply';
import { Privacy, Terms } from './pages/Legal';
import { Dashboard } from './pages/Dashboard';
import { Mdt } from './pages/Mdt';
import { Team } from './pages/Team';
const Analytics = lazy(() => import('./pages/Analytics').then((m) => ({ default: m.Analytics })));
const ApplicationBans = lazy(() => import('./pages/ApplicationBans').then((m) => ({ default: m.ApplicationBans })));
const Applications = lazy(() => import('./pages/Applications').then((m) => ({ default: m.Applications })));
const Qualifications = lazy(() => import('./pages/Qualifications').then((m) => ({ default: m.Qualifications })));
const SupportTickets = lazy(() => import('./pages/tickets/SupportTickets').then((m) => ({ default: m.SupportTickets })));
const TicketDetail = lazy(() => import('./pages/tickets/TicketDetail').then((m) => ({ default: m.TicketDetail })));
const TranscriptView = lazy(() => import('./pages/tickets/TranscriptView').then((m) => ({ default: m.TranscriptView })));
const Academy = lazy(() => import('./pages/Academy').then((m) => ({ default: m.Academy })));
import { PersonDetail } from './pages/PersonDetail';
import { ReportDetail } from './pages/ReportDetail';
const Users = lazy(() => import('./pages/admin/Users').then((m) => ({ default: m.Users })));
const Roles = lazy(() => import('./pages/admin/Roles').then((m) => ({ default: m.Roles })));
const Audit = lazy(() => import('./pages/admin/Audit').then((m) => ({ default: m.Audit })));
const Settings = lazy(() => import('./pages/admin/Settings').then((m) => ({ default: m.Settings })));
const DangerSettingsPage = lazy(() => import('./pages/admin/DangerSettings').then((m) => ({ default: m.DangerSettingsPage })));
const LegalCodes = lazy(() => import('./pages/admin/LegalCodes').then((m) => ({ default: m.LegalCodes })));
const Shifts = lazy(() => import('./pages/admin/Shifts').then((m) => ({ default: m.Shifts })));
const Warnings = lazy(() => import('./pages/hr/Warnings').then((m) => ({ default: m.Warnings })));
const Backups = lazy(() => import('./pages/admin/Backups').then((m) => ({ default: m.Backups })));
const SystemStatus = lazy(() => import('./pages/admin/SystemStatus').then((m) => ({ default: m.SystemStatus })));
const OwnerArea = lazy(() => import('./pages/owner/OwnerArea').then((m) => ({ default: m.OwnerArea })));
const OwnerChannels = lazy(() => import('./pages/owner/Channels').then((m) => ({ default: m.OwnerChannels })));
const OwnerFeed = lazy(() => import('./pages/owner/Feed').then((m) => ({ default: m.OwnerFeed })));
const OwnerServers = lazy(() => import('./pages/owner/Servers').then((m) => ({ default: m.OwnerServers })));
const OwnerBot = lazy(() => import('./pages/owner/BotControl').then((m) => ({ default: m.OwnerBot })));
const OwnerMembers = lazy(() => import('./pages/owner/Members').then((m) => ({ default: m.OwnerMembers })));
const OwnerStats = lazy(() => import('./pages/owner/Stats').then((m) => ({ default: m.OwnerStats })));
const OwnerConsole = lazy(() => import('./pages/owner/Console').then((m) => ({ default: m.OwnerConsole })));
const OwnerAlerts = lazy(() => import('./pages/owner/Alerts').then((m) => ({ default: m.OwnerAlerts })));
const OwnerSend = lazy(() => import('./pages/owner/Send').then((m) => ({ default: m.OwnerSend })));
const OwnerControl = lazy(() => import('./pages/owner/Control').then((m) => ({ default: m.OwnerControl })));
const OwnerPremium = lazy(() => import('./pages/owner/Premium').then((m) => ({ default: m.OwnerPremium })));
const OwnerStructure = lazy(() => import('./pages/owner/Structure').then((m) => ({ default: m.OwnerStructure })));
const Logging = lazy(() => import('./pages/admin/Logging').then((m) => ({ default: m.Logging })));
const ServerLinks = lazy(() => import('./pages/admin/ServerLinks').then((m) => ({ default: m.ServerLinks })));
const MultiServer = lazy(() => import('./pages/admin/MultiServer').then((m) => ({ default: m.MultiServer })));
const MessageBuilder = lazy(() => import('./pages/message-builder/MessageBuilder').then((m) => ({ default: m.MessageBuilder })));
const Embeds = lazy(() => import('./pages/admin/Embeds').then((m) => ({ default: m.Embeds })));
const WelcomeSettings = lazy(() => import('./pages/admin/WelcomeSettings').then((m) => ({ default: m.WelcomeSettings })));
const LeaveSettings = lazy(() => import('./pages/admin/LeaveSettings').then((m) => ({ default: m.LeaveSettings })));
const Leave = lazy(() => import('./pages/Leave').then((m) => ({ default: m.Leave })));
const ShiftPlan = lazy(() => import('./pages/ShiftPlan').then((m) => ({ default: m.ShiftPlan })));
const CalendarPage = lazy(() => import('./pages/Calendar').then((m) => ({ default: m.Calendar })));
const Meetings = lazy(() => import('./pages/Meetings').then((m) => ({ default: m.Meetings })));
const MyRequests = lazy(() => import('./pages/MyRequests').then((m) => ({ default: m.MyRequests })));
const Announcements = lazy(() => import('./pages/Announcements').then((m) => ({ default: m.Announcements })));
const Documents = lazy(() => import('./pages/Documents').then((m) => ({ default: m.Documents })));
const Statistics = lazy(() => import('./pages/Statistics').then((m) => ({ default: m.Statistics })));
const TeamList = lazy(() => import('./pages/TeamList').then((m) => ({ default: m.TeamList })));
const RadioCodes = lazy(() => import('./pages/RadioCodes').then((m) => ({ default: m.RadioCodes })));
const RadioWhitelist = lazy(() => import('./pages/RadioWhitelist').then((m) => ({ default: m.RadioWhitelist })));
const TeamChance = lazy(() => import('./pages/TeamChance').then((m) => ({ default: m.TeamChance })));
const StaffLists = lazy(() => import('./pages/DiscordPanels').then((m) => ({ default: m.StaffLists })));
const FormPanels = lazy(() => import('./pages/DiscordPanels').then((m) => ({ default: m.FormPanels })));
const InfoPanels = lazy(() => import('./pages/DiscordPanels').then((m) => ({ default: m.InfoPanels })));
const PersonnelOverview = lazy(() => import('./pages/hr/PersonnelOverview').then((m) => ({ default: m.PersonnelOverview })));
const PersonnelFile = lazy(() => import('./pages/hr/PersonnelFile').then((m) => ({ default: m.PersonnelFile })));
const Promotions = lazy(() => import('./pages/hr/Promotions').then((m) => ({ default: m.Promotions })));
const HrSettings = lazy(() => import('./pages/hr/HrSettings').then((m) => ({ default: m.HrSettings })));
const Trainings = lazy(() => import('./pages/hr/Trainings').then((m) => ({ default: m.Trainings })));
const Certificate = lazy(() => import('./pages/hr/Trainings').then((m) => ({ default: m.Certificate })));
const ExamEditorPage = lazy(() => import('./pages/hr/exams/ExamEditor').then((m) => ({ default: m.ExamEditorPage })));
const ExamStartPage = lazy(() => import('./pages/hr/exams/ExamTake').then((m) => ({ default: m.ExamStartPage })));
const AttemptPage = lazy(() => import('./pages/hr/exams/ExamTake').then((m) => ({ default: m.AttemptPage })));
const ExamResultsPage = lazy(() => import('./pages/hr/exams/ExamResults').then((m) => ({ default: m.ExamResultsPage })));
const ServiceNumbers = lazy(() => import('./pages/hr/ServiceNumbers').then((m) => ({ default: m.ServiceNumbers })));
const DutyReports = lazy(() => import('./pages/DutyReports').then((m) => ({ default: m.DutyReports })));
const Offices = lazy(() => import('./pages/Offices').then((m) => ({ default: m.Offices })));
const PersonalSettings = lazy(() => import('./pages/PersonalSettings').then((m) => ({ default: m.PersonalSettings })));
const OrgPage = lazy(() => import('./pages/Org').then((m) => ({ default: m.OrgPage })));
const HelpCenter = lazy(() => import('./pages/Help').then((m) => ({ default: m.HelpCenter })));
const AccessMatrix = lazy(() => import('./pages/admin/AccessMatrix').then((m) => ({ default: m.AccessMatrix })));
const MdtPersonnel = lazy(() => import('./pages/mdt/MdtPersonnel').then((m) => ({ default: m.MdtPersonnel })));
const UnitPersonnelPage = lazy(() => import('./pages/hr/TrainingExt').then((m) => ({ default: m.UnitPersonnelPage })));
const UnitFilePage = lazy(() => import('./pages/hr/TrainingExt').then((m) => ({ default: m.UnitFilePage })));
const QualificationRegistryPage = lazy(() => import('./pages/hr/TrainingExt').then((m) => ({ default: m.QualificationRegistryPage })));
const LearningMaterialsPage = lazy(() => import('./pages/hr/TrainingExt').then((m) => ({ default: m.LearningMaterialsPage })));
const PracticalExamsPage = lazy(() => import('./pages/hr/TrainingExt').then((m) => ({ default: m.PracticalExamsPage })));
const Studio = lazy(() => import('./pages/admin/Studio').then((m) => ({ default: m.Studio })));
import * as R from './pages/resources';
const SituationPage = lazy(() => import('./pages/premium/Situation').then((m) => ({ default: m.SituationPage })));
const CasesPage = lazy(() => import('./pages/premium/Cases').then((m) => ({ default: m.CasesPage })));
const CaseDetailPage = lazy(() => import('./pages/premium/Cases').then((m) => ({ default: m.CaseDetailPage })));
const QualityPage = lazy(() => import('./pages/premium/Quality').then((m) => ({ default: m.QualityPage })));
const ForecastPage = lazy(() => import('./pages/premium/Forecast').then((m) => ({ default: m.ForecastPage })));
const SystemStatusPage = lazy(() => import('./pages/premium/SystemStatus').then((m) => ({ default: m.SystemStatusPage })));
import { CadLayout } from './pages/cad/CadLayout';
const CadDashboard = lazy(() => import('./pages/cad/CadDashboard').then((m) => ({ default: m.CadDashboard })));
const CadIncidents = lazy(() => import('./pages/cad/CadIncidents').then((m) => ({ default: m.CadIncidents })));
const CadMapPage = lazy(() => import('./pages/cad/CadOps').then((m) => ({ default: m.CadMapPage })));
const CadCalls = lazy(() => import('./pages/cad/CadOps').then((m) => ({ default: m.CadCalls })));
const CadUnits = lazy(() => import('./pages/cad/CadOps').then((m) => ({ default: m.CadUnits })));
const CadRadio = lazy(() => import('./pages/cad/CadOps').then((m) => ({ default: m.CadRadio })));
const CadTablet = lazy(() => import('./pages/cad/CadTablet').then((m) => ({ default: m.CadTablet })));
const ErlcLive = lazy(() => import('./pages/cad/ErlcLive').then((m) => ({ default: m.ErlcLive })));
const CadSettings = lazy(() => import('./pages/cad/CadAdmin').then((m) => ({ default: m.CadSettings })));
const CadTeam = lazy(() => import('./pages/cad/CadAdmin').then((m) => ({ default: m.CadTeam })));
const CadCrossServer = lazy(() => import('./pages/cad/CadAdmin').then((m) => ({ default: m.CadCrossServer })));
const CadLogs = lazy(() => import('./pages/cad/CadAdmin').then((m) => ({ default: m.CadLogs })));
const FleetPage = lazy(() => import('./pages/cad/Fleet').then((m) => ({ default: m.FleetPage })));
const CadMdt = lazy(() => import('./pages/cad/CadShift').then((m) => ({ default: m.CadMdt })));
const CadHandover = lazy(() => import('./pages/cad/CadShift').then((m) => ({ default: m.CadHandover })));
const CadStats = lazy(() => import('./pages/cad/CadShift').then((m) => ({ default: m.CadStats })));
import { MdtShell } from './pages/mdt/MdtShell';
import { ServerOverview } from './pages/ServerOverview';
import { getServer } from './lib/server';
const MdtCitizens = lazy(() => import('./pages/mdt/Citizens').then((m) => ({ default: m.MdtCitizens })));
const MdtVehicles = lazy(() => import('./pages/mdt/MdtRecords').then((m) => ({ default: m.MdtVehicles })));
const MdtWarrants = lazy(() => import('./pages/mdt/MdtRecords').then((m) => ({ default: m.MdtWarrants })));
const MdtSettings = lazy(() => import('./pages/mdt/MdtRecords').then((m) => ({ default: m.MdtSettings })));

/** Statistik: allgemeine Statistik ODER Bewerbungs-Statistik genügt. */
/** Fahndungstreffer stehen jetzt auf der Fahndungsseite – alte Links (auch aus Discord, `?id=`) dorthin umleiten. */
function WantedHitsRedirect() {
  const loc = useLocation();
  return <Navigate to={`/wanted${loc.search}`} replace />;
}

function AnalyticsGate() {
  const { can } = useAuth();
  return can('analytics.view') || (can('applications.view') && can('dashboard.applications.view')) ? <Analytics /> : <GuardForbidden need={['analytics.view']} />;
}

/** UI-seitige Routenprüfung (Komfort). Das Backend erzwingt dieselben Rechte unabhängig davon. */
/** Start: ohne gewählten Server erst die Server-Übersicht, sonst das Dashboard des Servers. */
function Home() {
  return <Navigate to={getServer() ? '/dashboard' : '/servers'} replace />;
}

/** Unbekannte Adresse: Hinweis + Weg zurück (Menüsuche oder Dashboard). */
function NotFound() {
  return (
    <div role="alert" className="mx-auto max-w-md py-16 text-center">
      <p className="text-5xl font-bold text-muted">404</p>
      <h1 className="mt-2 text-lg font-semibold">Seite nicht gefunden</h1>
      <p className="mt-1 text-sm text-muted">Diese Adresse gibt es nicht (mehr). Nutze die Menüsuche links (Taste „/“) oder gehe zurück zum Dashboard.</p>
      <Link to="/dashboard" className="mt-4 inline-block rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-fg">Zum Dashboard</Link>
    </div>
  );
}

/** Gemerktes Ziel nach dem Discord-Login (nur interne Pfade); gelöscht, sobald es erreicht ist. */
function loginNext(here: string) {
  try {
    const v = sessionStorage.getItem('login.next');
    if (!v || v === here || !/^\/(?!\/)[\w\-./%~]*$/.test(v)) { if (v) sessionStorage.removeItem('login.next'); return null; }
    return v;
  } catch { return null; }
}

/** Fehlt ein Recht nur, weil sein Modul auf diesem Server aus ist, sagt die 403-Seite das (statt „keine Berechtigung“). */
function GuardForbidden({ need }: { need: (string | undefined)[] }) {
  const { user, can } = useAuth();
  const off = new Set(user?.modulesOff ?? []);
  if (user?.serverBlocked) return <Forbidden blocked />;
  const missing = need.filter((p): p is string => !!p && !can(p));
  const modules = missing.flatMap((p) => p.split('|').map(moduleOfPermission));
  if (modules.length && user?.serverDisabled && modules.every((m) => m !== 'core')) return <Forbidden serverDisabled manage={!!user.globalAdmin} />;
  if (!modules.length || !modules.every((m) => off.has(m))) return <Forbidden />;
  const names = [...new Set(modules)].map((m) => moduleDef(m)?.name ?? m);
  // vom Bot-Owner nur für Premium freigegeben
  const premium = new Set(user?.modulesPremium ?? []);
  if (modules.every((m) => premium.has(m))) return <Forbidden module={names.join(', ')} premium manage={can('modules.manage')} />;
  return <Forbidden module={names.join(', ')} manage={can('modules.manage')} />;
}

function Guard({ perm, area, children }: { perm?: string; area?: string; children: ReactNode }) {
  const { user, loading, can } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="p-6"><SkeletonRows /></div>;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  // nach „Mit Discord anmelden“: zur ursprünglich aufgerufenen Seite zurück (z. B. Transkript-Link aus Discord)
  const next = loginNext(loc.pathname);
  if (next) return <Navigate to={next} replace />;
  if ((perm && !can(perm)) || (area && !can(area))) return <GuardForbidden need={[perm, area]} />;
  return <ErrorBoundary resetKey={loc.pathname}><Suspense fallback={<SkeletonRows />}>{children}</Suspense></ErrorBoundary>;
}

// key: beim Wechsel zwischen Listen (Personen → Fahrzeuge) startet die Seite frisch statt Suche/Seite mitzunehmen
const list = (cfg: Parameters<typeof ResourcePage>[0]['cfg'], perm: string) => <Guard perm={perm}><ResourcePage key={cfg.endpoint + (cfg.detailPath?.({ id: '' }) ?? '')} cfg={cfg} /></Guard>;
const rec = (key: keyof typeof R.records, perm: string) => <Guard perm={perm}><RecordPage cfg={R.records[key]!} /></Guard>;

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/bewerbung/:token" element={<WebApply />} />
        <Route path="/datenschutz" element={<Privacy />} />
        <Route path="/nutzungsbedingungen" element={<Terms />} />
        {/* Online-Transkript: eigene Seite (auch für Ticket-Ersteller ohne Team-Rechte); Zugriff prüft das System bei jedem Abruf */}
        <Route path="/transcript/:ref" element={<Guard><TranscriptView /></Guard>} />
        {/* Owner-Bereich: eigenes Layout außerhalb des Dashboards, nur für den Bot-Owner */}
        <Route path="/owner" element={<Guard><OwnerArea /></Guard>}>
          <Route index element={<Navigate to="channels" replace />} />
          <Route path="channels" element={<OwnerChannels />} />
          <Route path="feed" element={<OwnerFeed />} />
          <Route path="servers" element={<OwnerServers />} />
          <Route path="bot" element={<OwnerBot />} />
          <Route path="members" element={<OwnerMembers />} />
          <Route path="stats" element={<OwnerStats />} />
          <Route path="console" element={<OwnerConsole />} />
          <Route path="alerts" element={<OwnerAlerts />} />
          <Route path="send" element={<OwnerSend />} />
          <Route path="structure" element={<OwnerStructure />} />
          <Route path="premium" element={<OwnerPremium />} />
          <Route path="control" element={<OwnerControl />} />
        </Route>
        <Route element={<Guard><AppShell /></Guard>}>
          {/* Polizei-MDT und CAD-Leitstelle: Bereiche im gemeinsamen Rahmen, Unterseiten als Reiter */}
          <Route path="mdt" element={<Guard perm="dashboard.view"><MdtShell /></Guard>}>
            <Route index element={<Mdt />} />
            <Route path="unit" element={<Guard perm="cad.view"><CadMdt /></Guard>} />
            <Route path="citizens" element={<Guard perm="persons.view"><MdtCitizens /></Guard>} />
            <Route path="vehicles" element={<Guard perm="vehicles.view"><MdtVehicles /></Guard>} />
            <Route path="warrants" element={<Guard perm="wanted.view"><MdtWarrants /></Guard>} />
            <Route path="fleet" element={<Guard perm="fleet.view"><FleetPage /></Guard>} />
            <Route path="reports" element={list({ ...R.reports, detailPath: (r) => `/mdt/reports/${r.id}` }, 'reports.view')} />
            <Route path="reports/:id" element={<Guard perm="reports.view"><ReportDetail /></Guard>} />
            <Route path="incidents" element={list({ ...R.incidents, detailPath: (r) => `/mdt/incidents/${r.id}` }, 'incidents.view')} />
            <Route path="incidents/:id" element={<Guard perm="incidents.view"><RecordPage cfg={{ ...R.records.incidents!, back: '/mdt/incidents' }} /></Guard>} />
            <Route path="roster" element={<Guard perm="team.view"><TeamList /></Guard>} />
            <Route path="officers" element={list(R.personnel, 'personnel.view')} />
            <Route path="personnel" element={<Guard perm="team.view"><MdtPersonnel /></Guard>} />
            <Route path="settings" element={<Guard perm="settings.manage"><MdtSettings /></Guard>} />
          </Route>
          <Route path="cad" element={<Guard perm="cad.view" area="dashboard.cad.view"><CadLayout /></Guard>}>
            <Route index element={<Guard perm="cad.view"><CadDashboard /></Guard>} />
            <Route path="tablet" element={<Guard perm="cad.view"><CadTablet /></Guard>} />
            <Route path="incidents" element={<Guard perm="cad.view"><CadIncidents /></Guard>} />
            <Route path="map" element={<Guard perm="cad.view"><CadMapPage /></Guard>} />
            <Route path="units" element={<Guard perm="cad.view"><CadUnits /></Guard>} />
            <Route path="radio" element={<Guard perm="cad.view"><CadRadio /></Guard>} />
            <Route path="calls" element={<Guard perm="cad.view"><CadCalls /></Guard>} />
            <Route path="mdt" element={<Guard perm="cad.view"><CadMdt /></Guard>} />
            <Route path="fleet" element={<Guard perm="fleet.view"><FleetPage /></Guard>} />
            <Route path="handover" element={<Guard perm="cad.view"><CadHandover /></Guard>} />
            <Route path="stats" element={<Guard perm="cad.view_stats"><CadStats /></Guard>} />
            <Route path="erlc" element={<Guard perm="cad.view_erlc"><ErlcLive /></Guard>} />
            <Route path="team" element={<Guard perm="cad.view"><CadTeam /></Guard>} />
            <Route path="personnel" element={<Guard perm="cad.view"><MdtPersonnel title="🧭 Qualifikationen & Führung" /></Guard>} />
            <Route path="cross-server" element={<Guard perm="cad.view"><CadCrossServer /></Guard>} />
            <Route path="logs" element={<Guard perm="cad.view_logs"><CadLogs /></Guard>} />
            <Route path="settings" element={<Guard perm="cad.view"><CadSettings /></Guard>} />
          </Route>
          <Route index element={<Home />} />
          <Route path="servers" element={<ServerOverview />} />
          <Route path="dashboard" element={<Guard perm="dashboard.view"><Dashboard /></Guard>} />
          <Route path="org" element={<Guard perm="org.view"><OrgPage /></Guard>} />
          <Route path="help" element={<Guard perm="help.view"><HelpCenter /></Guard>} />
          <Route path="admin/access-matrix" element={<Guard perm="roles.view" area="dashboard.settings.view"><AccessMatrix /></Guard>} />
          <Route path="personnel/unit" element={<Guard perm="personnel.view_unit"><UnitPersonnelPage /></Guard>} />
          <Route path="personnel/unit/:id" element={<Guard perm="personnel.view_unit"><UnitFilePage /></Guard>} />
          <Route path="qualification-registry" element={<Guard perm="qualification.view|qualification.manage"><QualificationRegistryPage /></Guard>} />
          <Route path="training/materials" element={<Guard perm="training.view"><LearningMaterialsPage /></Guard>} />
          <Route path="training/practical" element={<Guard perm="exam.view|exam.conduct"><PracticalExamsPage /></Guard>} />
          <Route path="team" element={<Guard perm="team.view" area="dashboard.team.view"><Team /></Guard>} />
          <Route path="teamlist" element={<Guard perm="team.view" area="dashboard.team.view"><TeamList /></Guard>} />
          <Route path="staff-lists" element={<Guard perm="team.view" area="dashboard.team.view"><StaffLists /></Guard>} />
          <Route path="admin/form-panels" element={<Guard perm="settings.view" area="dashboard.settings.view"><FormPanels /></Guard>} />
          <Route path="admin/info-panels" element={<Guard perm="settings.view" area="dashboard.settings.view"><InfoPanels /></Guard>} />
          <Route path="duty-reports" element={<Guard perm="dutyreports.view"><DutyReports /></Guard>} />
          <Route path="offices" element={<Guard perm="team.view" area="dashboard.offices.view"><Offices /></Guard>} />
          <Route path="radio-codes" element={<Guard perm="radio.view" area="dashboard.radio.view"><RadioCodes /></Guard>} />
          <Route path="radio-whitelist" element={<Guard perm="radiowhitelist.view"><RadioWhitelist /></Guard>} />
          <Route path="teamchance" element={<Guard perm="teamchance.view" area="dashboard.teamchance.view"><TeamChance /></Guard>} />
          <Route path="me/settings" element={<Guard perm="dashboard.view"><PersonalSettings /></Guard>} />
          {/* „Leitstelle (klassisch)“ ist im CAD aufgegangen – alte Links landen dort */}
          <Route path="dispatch" element={<Navigate to="/cad" replace />} />
          <Route path="support-tickets" element={<Guard perm="ticket.view" area="dashboard.tickets.view"><SupportTickets /></Guard>} />
          <Route path="voice-support" element={<Navigate to="/offices#support" replace />} />
          <Route path="support-tickets/:id" element={<Guard perm="ticket.view" area="dashboard.tickets.view"><TicketDetail /></Guard>} />
          <Route path="incidents" element={list(R.incidents as never, 'incidents.view')} />
          <Route path="incidents/:id" element={rec('incidents', 'incidents.view')} />
          <Route path="persons" element={list(R.persons as never, 'persons.view')} />
          <Route path="persons/:id" element={<Guard perm="persons.view"><PersonDetail /></Guard>} />
          <Route path="vehicles" element={list(R.vehicles as never, 'vehicles.view')} />
          <Route path="vehicles/:id" element={rec('vehicles', 'vehicles.view')} />
          <Route path="reports" element={list(R.reports as never, 'reports.view')} />
          <Route path="reports/:id" element={<Guard perm="reports.view"><ReportDetail /></Guard>} />
          {/* Strafzettel entfernt – alte Links landen bei den Personen */}
          <Route path="tickets" element={<Navigate to="/persons" replace />} />
          <Route path="tickets/:id" element={<Navigate to="/persons" replace />} />
          {/* Beschwerden laufen über Support-Tickets; alte Beschwerden bleiben per Link (Suche, Personenakte) erreichbar */}
          <Route path="complaints" element={<Navigate to="/support-tickets" replace />} />
          <Route path="complaints/:id" element={rec('complaints', 'complaints.view')} />
          <Route path="wanted" element={list(R.wanted as never, 'wanted.view')} />
          <Route path="wanted/hits" element={<WantedHitsRedirect />} />
          <Route path="wanted/:id" element={rec('wanted', 'wanted.view')} />
          <Route path="personnel" element={<Guard perm="personnel.view"><PersonnelOverview /></Guard>} />
          <Route path="personnel/:id" element={<Guard perm="personnel.view"><PersonnelFile /></Guard>} />
          <Route path="warnings" element={<Guard perm="warning.view"><Warnings /></Guard>} />
          <Route path="promotions" element={<Guard perm="promotion.view"><Promotions /></Guard>} />
          <Route path="trainings" element={<Guard perm="training.view|exam.view"><Trainings /></Guard>} />
          <Route path="trainings/exams/new" element={<Guard perm="exam.create"><ExamEditorPage /></Guard>} />
          <Route path="trainings/exams/:id" element={<Guard perm="exam.view"><ExamStartPage /></Guard>} />
          <Route path="trainings/exams/:id/edit" element={<Guard perm="exam.manage"><ExamEditorPage /></Guard>} />
          <Route path="trainings/exams/:id/results" element={<Guard perm="exam.view"><ExamResultsPage /></Guard>} />
          <Route path="trainings/attempts/:id" element={<Guard perm="exam.view"><AttemptPage /></Guard>} />
          <Route path="certificates/:no" element={<Guard perm="dashboard.view"><Certificate /></Guard>} />
          <Route path="service-numbers" element={<Guard perm="dienstnummer.view"><ServiceNumbers /></Guard>} />
          <Route path="admin/personnel" element={<Guard perm="personnel.view" area="dashboard.settings.view"><HrSettings /></Guard>} />
          <Route path="applications" element={<Guard perm="applications.view" area="dashboard.applications.view"><Applications /></Guard>} />
          <Route path="application-bans" element={<Guard perm="applications.view" area="dashboard.applications.view"><ApplicationBans /></Guard>} />
          <Route path="applications/analytics" element={<Navigate to="/analytics?tab=bewerbungen" replace />} />
          <Route path="applications/:id" element={rec('applications', 'applications.view')} />
          <Route path="qualifications" element={<Guard perm="qualifications.view" area="dashboard.applications.view"><Qualifications /></Guard>} />
          <Route path="academy" element={<Guard perm="academy.view"><Academy /></Guard>} />
          {/* „Kommunikation“ entfernt – alte Links landen bei den Funk-Codes */}
          <Route path="communication" element={<Navigate to="/radio-codes" replace />} />
          <Route path="analytics" element={<Guard><AnalyticsGate /></Guard>} />
          <Route path="admin/users" element={<Guard perm="users.view" area="dashboard.settings.view"><Users /></Guard>} />
          <Route path="admin/roles" element={<Guard perm="roles.view" area="dashboard.settings.view"><Roles /></Guard>} />
          <Route path="admin/overrides" element={<Navigate to="/admin/users" replace />} />
          <Route path="admin/permissions" element={<Navigate to="/admin/roles" replace />} />
          <Route path="admin/audit" element={<Guard perm="audit.view" area="dashboard.logs.view"><Audit /></Guard>} />
          <Route path="admin/shifts" element={<Guard perm="settings.view" area="dashboard.settings.view"><Shifts /></Guard>} />
          <Route path="admin/servers" element={<Guard perm="settings.view" area="dashboard.settings.view"><ServerLinks /></Guard>} />
          <Route path="admin/multi-server" element={<Guard perm="servers.view" area="dashboard.settings.view"><MultiServer /></Guard>} />
          <Route path="admin/backups" element={<Guard perm="backup.view|settings.manage" area="dashboard.settings.view"><Backups /></Guard>} />
          <Route path="admin/system" element={<Guard perm="settings.view" area="dashboard.settings.view"><SystemStatus /></Guard>} />
          <Route path="admin/integrations" element={<Guard perm="integrations.view"><SystemStatusPage /></Guard>} />
          <Route path="situation" element={<Guard perm="situation.view"><SituationPage /></Guard>} />
          <Route path="cases" element={<Guard perm="cases.view"><CasesPage /></Guard>} />
          <Route path="cases/:id" element={<Guard perm="cases.view"><CaseDetailPage /></Guard>} />
          <Route path="quality" element={<Guard perm="quality.view"><QualityPage /></Guard>} />
          <Route path="forecast" element={<Guard perm="forecast.view"><ForecastPage /></Guard>} />
          <Route path="admin/logging" element={<Guard perm="settings.view" area="dashboard.settings.view"><Logging /></Guard>} />
          <Route path="message-builder" element={<Guard perm="messagebuilder.view"><MessageBuilder /></Guard>} />
          <Route path="embed-builder" element={<Navigate to="/message-builder" replace />} />
          <Route path="admin/embeds" element={<Guard perm="settings.view" area="dashboard.settings.view"><Embeds /></Guard>} />
          <Route path="admin/welcome" element={<Guard perm="settings.view" area="dashboard.settings.view"><WelcomeSettings /></Guard>} />
          <Route path="admin/leave" element={<Guard perm="settings.view" area="dashboard.settings.view"><LeaveSettings /></Guard>} />
          <Route path="leave" element={<Guard perm="leave.request"><Leave /></Guard>} />
          <Route path="shiftplan" element={<Guard perm="shiftplan.view"><ShiftPlan /></Guard>} />
          <Route path="calendar" element={<Guard perm="calendar.view"><CalendarPage /></Guard>} />
          <Route path="meetings" element={<Guard perm="meetings.view"><Meetings /></Guard>} />
          <Route path="announcements" element={<Guard perm="announce.view"><Announcements /></Guard>} />
          <Route path="documents" element={<Guard perm="documents.view"><Documents /></Guard>} />
          <Route path="statistics" element={<Guard perm="dashboard.view"><Statistics /></Guard>} />
          <Route path="my-requests" element={<Guard perm="promotion.request|transfer.request"><MyRequests /></Guard>} />
          <Route path="admin/danger-level" element={<Guard perm="settings.manage" area="dashboard.settings.view"><DangerSettingsPage /></Guard>} />
          <Route path="admin/legal-codes" element={<Guard perm="settings.view" area="dashboard.settings.view"><LegalCodes /></Guard>} />
          <Route path="admin/settings" element={<Guard perm="settings.view" area="dashboard.settings.view"><Settings /></Guard>} />
          <Route path="admin/studio" element={<Guard perm="studio.view" area="dashboard.settings.view"><Studio /></Guard>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
