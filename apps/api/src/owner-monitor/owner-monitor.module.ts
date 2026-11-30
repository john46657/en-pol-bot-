import { Module } from '@nestjs/common';
import { OwnerMonitorController } from './owner-monitor.controller';
import { OwnerMonitorService } from './owner-monitor.service';

@Module({ controllers: [OwnerMonitorController], providers: [OwnerMonitorService] })
export class OwnerMonitorModule {}
