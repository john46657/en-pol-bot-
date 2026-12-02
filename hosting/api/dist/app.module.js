"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const leave_module_1 = require("./leave/leave.module");
const roster_module_1 = require("./team-roster/roster.module");
const me_module_1 = require("./me/me.module");
const radio_codes_module_1 = require("./radio-codes/radio-codes.module");
const teamchance_module_1 = require("./teamchance/teamchance.module");
const cad_module_1 = require("./cad/cad.module");
const mdt_module_1 = require("./mdt/mdt.module");
const fleet_module_1 = require("./fleet/fleet.module");
const help_module_1 = require("./help/help.module");
const org_module_1 = require("./org/org.module");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const throttler_1 = require("@nestjs/throttler");
const throttler_guard_1 = require("./common/throttler.guard");
const env_1 = require("./config/env");
const prisma_module_1 = require("./prisma/prisma.module");
const authz_module_1 = require("./authz/authz.module");
const audit_module_1 = require("./audit/audit.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const persons_module_1 = require("./persons/persons.module");
const vehicles_module_1 = require("./vehicles/vehicles.module");
const tickets_module_1 = require("./tickets/tickets.module");
const dispatch_module_1 = require("./dispatch/dispatch.module");
const reports_module_1 = require("./reports/reports.module");
const complaints_module_1 = require("./complaints/complaints.module");
const wanted_module_1 = require("./wanted/wanted.module");
const personnel_module_1 = require("./personnel/personnel.module");
const duty_module_1 = require("./duty/duty.module");
const reminders_module_1 = require("./reminders/reminders.module");
const applications_module_1 = require("./applications/applications.module");
const application_bans_module_1 = require("./application-bans/application-bans.module");
const academy_module_1 = require("./academy/academy.module");
const notifications_module_1 = require("./notifications/notifications.module");
const system_status_module_1 = require("./system-status/system-status.module");
const owner_monitor_module_1 = require("./owner-monitor/owner-monitor.module");
const premium_module_1 = require("./premium/premium.module");
const search_module_1 = require("./search/search.module");
const communication_module_1 = require("./communication/communication.module");
const analytics_module_1 = require("./analytics/analytics.module");
const realtime_module_1 = require("./realtime/realtime.module");
const admin_module_1 = require("./admin/admin.module");
const export_module_1 = require("./export/export.module");
const media_module_1 = require("./media/media.module");
const studio_module_1 = require("./studio/studio.module");
const discord_module_1 = require("./discord/discord.module");
const danger_module_1 = require("./danger/danger.module");
const radio_module_1 = require("./radio/radio.module");
const sek_module_1 = require("./sek/sek.module");
const qualifications_module_1 = require("./qualifications/qualifications.module");
const tickets_module_2 = require("./support-tickets/tickets.module");
const audit_controller_1 = require("./audit/audit.controller");
const health_controller_1 = require("./health/health.controller");
const guards_1 = require("./authz/guards");
const all_exceptions_filter_1 = require("./common/all-exceptions.filter");
const request_id_middleware_1 = require("./common/request-id.middleware");
const origin_middleware_1 = require("./common/origin.middleware");
const guild_context_1 = require("./common/guild-context");
const locks_module_1 = require("./locks/locks.module");
const workflows_module_1 = require("./workflows/workflows.module");
const welcome_module_1 = require("./welcome/welcome.module");
const voice_support_module_1 = require("./voice-support/voice-support.module");
const embeds_module_1 = require("./embeds/embeds.module");
const server_links_module_1 = require("./server-links/server-links.module");
const multi_server_module_1 = require("./multi-server/multi-server.module");
const multi_server_restore_module_1 = require("./multi-server/multi-server-restore.module");
const message_builder_module_1 = require("./message-builder/message-builder.module");
const logging_module_1 = require("./logging/logging.module");
const backup_module_1 = require("./backup/backup.module");
const verification_module_1 = require("./verification/verification.module");
const panels_module_1 = require("./discord-panels/panels.module");
const duty_reports_module_1 = require("./duty-reports/duty-reports.module");
const hr_module_1 = require("./hr/hr.module");
const shiftplan_module_1 = require("./shiftplan/shiftplan.module");
const calendar_module_1 = require("./calendar/calendar.module");
const announcements_module_1 = require("./announcements/announcements.module");
const documents_module_1 = require("./documents/documents.module");
const workspace_controller_1 = require("./workspace/workspace.controller");
const integrations_module_1 = require("./integrations/integrations.module");
const quality_module_1 = require("./quality/quality.module");
const cases_module_1 = require("./cases/cases.module");
const situation_module_1 = require("./situation/situation.module");
const forecast_module_1 = require("./forecast/forecast.module");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(request_id_middleware_1.RequestIdMiddleware, origin_middleware_1.OriginMiddleware, guild_context_1.GuildContextMiddleware).forRoutes('{*splat}');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            throttler_1.ThrottlerModule.forRoot({ throttlers: [{ ttl: 60_000, limit: process.env.NODE_ENV === 'test' ? 10_000 : (0, env_1.loadEnv)().RATE_LIMIT }], errorMessage: 'Zu viele Anfragen – bitte kurz warten.' }),
            core_1.DiscoveryModule, prisma_module_1.PrismaModule, authz_module_1.AuthzModule, audit_module_1.AuditModule, auth_module_1.AuthModule, users_module_1.UsersModule, help_module_1.HelpModule, org_module_1.OrgModule, persons_module_1.PersonsModule, vehicles_module_1.VehiclesModule, tickets_module_1.TicketsModule,
            dispatch_module_1.DispatchModule, reports_module_1.ReportsModule, complaints_module_1.ComplaintsModule, wanted_module_1.WantedModule,
            personnel_module_1.PersonnelModule, duty_module_1.DutyModule, reminders_module_1.RemindersModule, applications_module_1.ApplicationsModule, application_bans_module_1.ApplicationBansModule, academy_module_1.AcademyModule, notifications_module_1.NotificationsModule, search_module_1.SearchModule, communication_module_1.CommunicationModule, analytics_module_1.AnalyticsModule, realtime_module_1.RealtimeModule, admin_module_1.AdminModule, export_module_1.ExportModule, media_module_1.MediaModule, studio_module_1.StudioModule, discord_module_1.DiscordModule, danger_module_1.DangerModule, radio_module_1.RadioModule, sek_module_1.SekModule, qualifications_module_1.QualificationsModule, tickets_module_2.SupportTicketsModule, leave_module_1.LeaveModule, roster_module_1.RosterModule, me_module_1.MeModule, radio_codes_module_1.RadioCodesModule, teamchance_module_1.TeamChanceModule, cad_module_1.CadModule, mdt_module_1.MdtModule, fleet_module_1.FleetModule, locks_module_1.LocksModule, workflows_module_1.WorkflowsModule, welcome_module_1.WelcomeModule, voice_support_module_1.VoiceSupportModule, embeds_module_1.EmbedsModule, message_builder_module_1.MessageBuilderModule, server_links_module_1.ServerLinksModule, multi_server_module_1.MultiServerModule, multi_server_restore_module_1.MultiServerRestoreModule, logging_module_1.LoggingModule, backup_module_1.BackupModule, verification_module_1.VerificationModule, panels_module_1.PanelsModule, duty_reports_module_1.DutyReportsModule, hr_module_1.HrModule, shiftplan_module_1.ShiftPlanModule, calendar_module_1.CalendarModule, announcements_module_1.AnnouncementsModule, documents_module_1.DocumentsModule, workspace_controller_1.WorkspaceModule, system_status_module_1.SystemStatusModule, owner_monitor_module_1.OwnerMonitorModule, premium_module_1.PremiumModule,
            integrations_module_1.IntegrationsModule, quality_module_1.QualityModule, cases_module_1.CasesModule, situation_module_1.SituationModule, forecast_module_1.ForecastModule,
        ],
        controllers: [health_controller_1.HealthController, audit_controller_1.AuditController],
        providers: [
            { provide: core_1.APP_FILTER, useClass: all_exceptions_filter_1.AllExceptionsFilter },
            { provide: core_1.APP_GUARD, useClass: throttler_guard_1.BotAwareThrottlerGuard },
            { provide: core_1.APP_GUARD, useClass: guards_1.AuthGuard },
            { provide: core_1.APP_GUARD, useClass: guards_1.PermissionGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map