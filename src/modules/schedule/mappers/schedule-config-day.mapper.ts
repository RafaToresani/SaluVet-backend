import { ScheduleConfigDay } from '../../../../generated/prisma';
import { ScheduleConfigDayResponse } from '../dtos/schedule-config-day.response';

export function scheduleConfigDayToScheduleConfigDayResponse(
  scheduleConfigDay: ScheduleConfigDay,
): ScheduleConfigDayResponse {
  return {
    id: scheduleConfigDay.id,
    scheduleId: scheduleConfigDay.scheduleId,
    isActive: scheduleConfigDay.isActive,
    weekday: scheduleConfigDay.weekday,
    startTime: scheduleConfigDay.startTime,
    endTime: scheduleConfigDay.endTime,
  };
}
