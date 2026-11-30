import { Module } from '@nestjs/common';
import { OwnerBotController, OwnerMonitorController } from './owner-monitor.controller';
import { OwnerLiveService } from './owner-live.service';
import { OwnerMonitorService } from './owner-monitor.service';
import { OwnerModerationService } from './owner-moderation.service';

@Module({ controllers: [OwnerMonitorController, OwnerBotController], providers: [OwnerMonitorService, OwnerLiveService, OwnerModerationService] })
export class OwnerMonitorModule {}
