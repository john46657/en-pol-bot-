"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OwnerMonitorModule = void 0;
const common_1 = require("@nestjs/common");
const owner_monitor_controller_1 = require("./owner-monitor.controller");
const owner_premium_service_1 = require("./owner-premium.service");
const owner_control_service_1 = require("./owner-control.service");
const owner_live_service_1 = require("./owner-live.service");
const owner_monitor_service_1 = require("./owner-monitor.service");
const owner_moderation_service_1 = require("./owner-moderation.service");
const owner_tools_service_1 = require("./owner-tools.service");
const owner_alerts_service_1 = require("./owner-alerts.service");
let OwnerMonitorModule = class OwnerMonitorModule {
};
exports.OwnerMonitorModule = OwnerMonitorModule;
exports.OwnerMonitorModule = OwnerMonitorModule = __decorate([
    (0, common_1.Module)({ controllers: [owner_monitor_controller_1.OwnerMonitorController, owner_monitor_controller_1.OwnerBotController, owner_monitor_controller_1.PremiumController], providers: [owner_monitor_service_1.OwnerMonitorService, owner_live_service_1.OwnerLiveService, owner_moderation_service_1.OwnerModerationService, owner_tools_service_1.OwnerToolsService, owner_alerts_service_1.OwnerAlertsService, owner_premium_service_1.OwnerPremiumService, owner_control_service_1.OwnerControlService] })
], OwnerMonitorModule);
//# sourceMappingURL=owner-monitor.module.js.map