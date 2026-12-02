import { Module } from '@nestjs/common';
import { OwnerMonitorModule } from '../owner-monitor/owner-monitor.module';
import { OwnerPremiumController, PremiumController } from './premium.controller';
import { PremiumService } from './premium.service';

@Module({ imports: [OwnerMonitorModule], controllers: [OwnerPremiumController, PremiumController], providers: [PremiumService], exports: [PremiumService] })
export class PremiumModule {}
