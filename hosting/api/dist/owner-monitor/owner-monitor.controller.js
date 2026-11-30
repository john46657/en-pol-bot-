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
exports.OwnerMonitorController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const zod_1 = require("zod");
const decorators_1 = require("../authz/decorators");
const audit_service_1 = require("../audit/audit.service");
const zod_pipe_1 = require("../common/zod.pipe");
const owner_monitor_service_1 = require("./owner-monitor.service");
const sf = zod_1.z.string().regex(/^\d{15,25}$/);
const msgQ = zod_1.z.object({ before: sf.optional(), after: sf.optional(), limit: zod_1.z.coerce.number().int().min(1).max(100).default(50) });
/** Owner-Seite: alle Kanäle + was geschrieben wird. Jeder Endpunkt prüft zusätzlich, dass der Aufrufer der Owner ist. */
let OwnerMonitorController = class OwnerMonitorController {
    s;
    audit;
    constructor(s, audit) {
        this.s = s;
        this.audit = audit;
    }
    /** Darf ich die Owner-Seite sehen? (Menüpunkt nur dann einblenden) */
    async me(a) { return { owner: await this.s.isOwner(a.userId) }; }
    async channels(a) {
        await this.s.assertOwner(a.userId);
        return this.s.channels();
    }
    async messages(a, id, q) {
        await this.s.assertOwner(a.userId);
        const res = await this.s.messages(id, q);
        // Öffnen eines Kanals protokollieren (nicht jedes automatische Nachladen)
        if (!q.before && !q.after)
            await this.audit.record(a, { action: 'owner.channel.view', module: 'admin', entityType: 'DiscordChannel', entityId: id, after: { guildId: res.guildId, name: res.channel.name } });
        return res;
    }
};
exports.OwnerMonitorController = OwnerMonitorController;
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('channels'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "channels", null);
__decorate([
    (0, common_1.Get)('channels/:id/messages'),
    (0, decorators_1.RequirePermission)('dashboard.view'),
    __param(0, (0, decorators_1.CurrentActor)()),
    __param(1, (0, common_1.Param)('id', (0, zod_pipe_1.zodBody)(sf))),
    __param(2, (0, common_1.Query)((0, zod_pipe_1.zodBody)(msgQ))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, void 0]),
    __metadata("design:returntype", Promise)
], OwnerMonitorController.prototype, "messages", null);
exports.OwnerMonitorController = OwnerMonitorController = __decorate([
    (0, swagger_1.ApiTags)('owner'),
    (0, common_1.Controller)('owner'),
    __metadata("design:paramtypes", [owner_monitor_service_1.OwnerMonitorService, audit_service_1.AuditService])
], OwnerMonitorController);
//# sourceMappingURL=owner-monitor.controller.js.map