import { Module } from '@nestjs/common';
import { ScheduleConfigService } from './services/schedule-config.service';
import { ScheduleConfigController } from './controllers/schedule-config.controller';

@Module({
  providers: [ScheduleConfigService],
  controllers: [ScheduleConfigController],
  exports: [ScheduleConfigService],
})
export class ScheduleModule {}
