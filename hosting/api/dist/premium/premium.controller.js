"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PremiumController = exports.OwnerPremiumController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const zod_1 = require("zod");
const shared_1 = require("@enrp/shared");
const decorators_1 = require("../authz/decorators");
const guild_context_1 = require("../common/guild-context");
const zod_pipe_1 = require("../common/zod.pipe");
const owner_monitor_service_1 = require("../owner-monitor/owner-monitor.service");
const premium_service_1 = require("./premium.service");
const days = zod_1.z.number().int().min(1, 'Mindestens 1 Tag.').max(shared_1.PREMIUM_MAX_DAYS, `Höchstens ${shared_1.PREMIUM_MAX_DAYS} Tage.`).nullable();
const note = zod_1.z.string().trim().max(200).nullable().optional().transform((v) => v || null);
const configBody = zod_1.z.object({
    enabled: zod_1.z.boolean(),
    modules: zod_1.z.array(zod_1.z.string().max(40)).max(50),
    info: zod_1.z.string().trim().max(shared_1.PREMIUM_INFO_MAX).nullable().optional().transform((v) => v || null),
    link: zod_1.z.string().trim().max(300).regex(/^https:\/\//, 'Nur https-Links.').nullable().optional().or(zod_1.z.literal('')).transform((v) => v || null),
    remindDays: zod_1.z.number().int().min(0).max(60),
    extras: zod_1.z.array(zod_1.z.string().refine((e) => shared_1.PREMIUM_EXTRA_KEYS.includes(e), 'Unbekanntes Extra.')).max(20).transform((a) => a).optional(),
    freeLimits: zod_1.z.object({ ticketPanels: zod_1.z.number().int().min(0).max(1000), ticketCategories: zod_1.z.number().int().min(0).max(1000), mbTemplates: zod_1.z.number().int().min(0).max(1000) }).strict().optional(),
}).strict();
const grantBody = zod_1.z.object({ days, note }).strict();
const codesBody = zod_1.z.object({
    count: zod_1.z.number().int().min(1).max(shared_1.PREMIUM_MAX_CODES_PER_BATCH, `Höchstens ${shared_1.PREMIUM_MAX_CODES_PER_BATCH} Codes auf einmal.`),
    days, maxUses: zod_1.z.number().int().min(1).max(1000), validDays: zod_1.z.number().int().min(1).max(shared_1.PREMIUM_MAX_DAYS).nullable(), note,
}).strict();
const sf = zod_1.z.string().regex(/^\d{15,25}$/);
const redeemBody = zod_1.z.object({ code: zod_1.z.string().trim().min(1, 'Code fehlt.').max(40), guildId: sf.optional() }).strict();
const statusQ = zod_1.z.object({ guildId: sf.optional() });
/** Owner-Bereich → Premium: Konfiguration, Vergabe je Server, Codes. Jeder Endpunkt prüft, dass der Aufrufer der Bot-Owner ist (sonst 404). */
let OwnerPremiumController = class OwnerPremiumController {
    s;
    owner;
    constructor(s, owner) {
        this.s = s;
        this.owner = owner;
    }
    async overview(a) { await this.owner.assertOwner(a.userId); return this.s.overview(); }
    async config(a, b) { await this.owner.assertOwner(a.userId); return this.s.setConfig(a, b); }
    async grant(a, id, b) { await this.owner.assertOwner(a.userId); return this.s.grant(a, id, b.days, b.note); }
    async revoke(a, id) { await this.owner.assertOwner(a.userId); return this.s.revoke(a, id); }
    async codes(a, b) { await this.owner.assertOwner(a.userId); return this.s.createCodes(a, b); }
    async revokeCode(a, id) { await this.owner.assertOwner(a.userId); return this.s.revokeCode(a, id); }
};
exports.OwnerPremiumController = OwnerPremiumController;
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerPremiumController.prototype, "overview", null);
__decorate([
    (0, common_1.Put)('config'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(configBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerPremiumController.prototype, "config", null);
__decorate([
    (0, common_1.Post)('servers/:serverId'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('serverId', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)((0, zod_pipe_1.zodBody)(grantBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerPremiumController.prototype, "grant", null);
__decorate([
    (0, common_1.Delete)('servers/:serverId'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('serverId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OwnerPremiumController.prototype, "revoke", null);
__decorate([
    (0, common_1.Post)('codes'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(codesBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", Promise)
], OwnerPremiumController.prototype, "codes", null);
__decorate([
    (0, common_1.Delete)('codes/:id'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], OwnerPremiumController.prototype, "revokeCode", null);
exports.OwnerPremiumController = OwnerPremiumController = __decorate([
    (0, swagger_1.ApiTags)('owner'),
    (0, common_1.Controller)('owner/premium'),
    __metadata("design:paramtypes", [premium_service_1.PremiumService, owner_monitor_service_1.OwnerMonitorService])
], OwnerPremiumController);
/**
 * Premium eines Servers (Header `X-Guild-Id` bzw. `guildId` ohne gewählten Server; auch vom Bot): Status für Mitglieder,
 * Einlösen mit `modules.manage` – beides prüft der Service gegen GENAU diesen Server.
 */
let PremiumController = class PremiumController {
    s;
    constructor(s) {
        this.s = s;
    }
    status(a, q) { return this.s.status(a, (0, guild_context_1.targetGuild)(q.guildId)); }
    redeem(a, b) { return this.s.redeem(a, (0, guild_context_1.targetGuild)(b.guildId), b.code); }
};
exports.PremiumController = PremiumController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Query)((0, zod_pipe_1.zodBody)(statusQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", void 0)
], PremiumController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('redeem'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Body)((0, zod_pipe_1.zodBody)(redeemBody))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, void 0]),
    __metadata("design:returntype", void 0)
], PremiumController.prototype, "redeem", null);
exports.PremiumController = PremiumController = __decorate([
    (0, swagger_1.ApiTags)('premium'),
    (0, decorators_1.ServiceAuthorized)(),
    (0, common_1.Controller)('premium'),
    __metadata("design:paramtypes", [premium_service_1.PremiumService])
], PremiumController);
//# sourceMappingURL=premium.controller.js.map