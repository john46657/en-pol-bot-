import { Module } from '@nestjs/common';
import { OwnerBotController, OwnerMonitorController, PremiumController } from './owner-monitor.controller';
import { OwnerPremiumService } from './owner-premium.service';
import { OwnerControlService } from './owner-control.service';
import { OwnerLiveService } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';
import { OwnerModerationService } from './owner-moderation.service';
import { OwnerToolsService } from './owner-tools.service';
import { OwnerAlertsService } from './owner-alerts.service';

@Module({ controllers: [OwnerMonitorController, OwnerBotController, PremiumController], providers: [OwnerMonitorService, OwnerLiveService, OwnerModerationService, OwnerToolsService, OwnerAlertsService, OwnerPremiumService, OwnerControlService] })
export class OwnerMonitorModule {}
