import { HttpStatus } from '@nestjs/common';
import { ErrorDefinition } from '../../../common/interfaces/error.interfaces';

export const AppointmentErrors = {
  NOT_FOUND: {
    code: 'APPOINTMENT_NOT_FOUND',
    status: HttpStatus.NOT_FOUND,
    message: 'Appointment not found',
  },
  DUPLICATED_SERVICES: {
    code: 'APPOINTMENT_DUPLICATED_SERVICES',
    status: HttpStatus.BAD_REQUEST,
    message: 'Duplicated services are not allowed',
  },
  DATE_IN_PAST: {
    code: 'APPOINTMENT_DATE_IN_PAST',
    status: HttpStatus.BAD_REQUEST,
    message: 'Appointment date cannot be in the past',
  },
  INVALID_DATE: {
    code: 'INVALID_DATE',
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid date',
  },
  INVALID_STATUS: {
    code: 'APPOINTMENT_INVALID_STATUS',
    status: HttpStatus.BAD_REQUEST,
    message: 'Invalid status',
  },
  CHANGES_REQUIRED: {
    code: 'APPOINTMENT_CHANGES_REQUIRED',
    status: HttpStatus.BAD_REQUEST,
    message: 'At least one change is required',
  },
  CANCELLED: {
    code: 'APPOINTMENT_CANCELLED',
    status: HttpStatus.BAD_REQUEST,
    message: 'A cancelled appointment cannot be rescheduled',
  },
  OVERLAP: {
    code: 'APPOINTMENT_OVERLAP',
    status: HttpStatus.BAD_REQUEST,
    message: 'Another appointment overlaps the requested time',
  },
  VET_UNAVAILABLE: {
    code: 'VET_UNAVAILABLE',
    status: HttpStatus.BAD_REQUEST,
    message: 'Veterinarian is not available on this day',
  },
  INVALID_START_TIME: {
    code: 'APPOINTMENT_INVALID_START_TIME',
    status: HttpStatus.BAD_REQUEST,
    message: 'Start time is not valid',
  },
  EXCEEDS_WORKDAY: {
    code: 'APPOINTMENT_EXCEEDS_WORKDAY',
    status: HttpStatus.BAD_REQUEST,
    message: 'Appointment duration exceeds the end of the workday',
  },
  CREATION_FAILED: {
    code: 'APPOINTMENT_CREATION_FAILED',
    status: HttpStatus.NOT_FOUND,
    message: 'Could not create the appointment',
  },
  RESCHEDULE_FAILED: {
    code: 'APPOINTMENT_RESCHEDULE_FAILED',
    status: HttpStatus.NOT_FOUND,
    message: 'Could not reschedule the appointment',
  },
  STATUS_UPDATE_FAILED: {
    code: 'APPOINTMENT_STATUS_UPDATE_FAILED',
    status: HttpStatus.NOT_FOUND,
    message: 'Could not update the appointment status',
  },
  NONE_ON_DATE: {
    code: 'APPOINTMENTS_NOT_FOUND_ON_DATE',
    status: HttpStatus.NOT_FOUND,
    message: 'No appointments found on that date',
  },
  NONE_FOR_PET: {
    code: 'APPOINTMENTS_NOT_FOUND_FOR_PET',
    status: HttpStatus.NOT_FOUND,
    message: 'No appointments found for this pet',
  },
} satisfies Record<string, ErrorDefinition>;
