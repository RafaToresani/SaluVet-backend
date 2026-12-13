import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const ScheduleErrors = {
  NOT_FOUND: {
    code: 'SCHEDULE_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Schedule configuration not found',
  },
  ALREADY_EXISTS: {
    code: 'SCHEDULE_ALREADY_EXISTS',
    status: HttpStatus.BAD_REQUEST,
    message: 'Schedule already exists',
  },
  DAY_NOT_FOUND: {
    code: 'SCHEDULE_DAY_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: ({ weekday }) => `Day ${weekday} not found`,
  },
  START_OUT_OF_RANGE: {
    code: 'SCHEDULE_START_OUT_OF_RANGE',
    status: HttpStatus.BAD_REQUEST,
    message: ({ weekday, max }) =>
      `Start time for ${weekday} must be between 0 and ${max}`,
  },
  END_OUT_OF_RANGE: {
    code: 'SCHEDULE_END_OUT_OF_RANGE',
    status: HttpStatus.BAD_REQUEST,
    message: ({ weekday, max }) =>
      `End time for ${weekday} must be between 0 and ${max}`,
  },
  START_NOT_BEFORE_END: {
    code: 'SCHEDULE_START_NOT_BEFORE_END',
    status: HttpStatus.BAD_REQUEST,
    message: ({ weekday }) =>
      `Start time for ${weekday} must be before end time`,
  },
} satisfies Record<string, ErrorDefinition>;
