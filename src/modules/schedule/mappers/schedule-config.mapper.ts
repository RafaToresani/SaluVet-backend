import {
  ScheduleConfig,
  ScheduleConfigDay,
} from '../../../../generated/prisma';
import { ScheduleConfigResponse } from '../dtos/schedule-config.response';
import { scheduleConfigDayToScheduleConfigDayResponse } from './schedule-config-day.mapper';

export function scheduleConfigToScheduleConfigResponse(
  scheduleConfig: ScheduleConfig & { days: ScheduleConfigDay[] },
): ScheduleConfigResponse {
  return {
    id: scheduleConfig.id,
    vetId: scheduleConfig.vetId,
    days: scheduleConfig.days.map((day) =>
      scheduleConfigDayToScheduleConfigDayResponse(day),
    ),
  };
}
