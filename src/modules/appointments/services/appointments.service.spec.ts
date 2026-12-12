import { UserErrors } from '../../users/errors/users.errors';
import { PetErrors } from '../../pets/errors/pets.errors';
import { ClinicalServiceErrors } from '../../clinical-services/errors/clinical-services.errors';
import { ScheduleErrors } from '../../schedule/errors/schedule.errors';
import { AppointmentErrors } from '../errors/appointments.errors';
import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsService } from './appointments.service';
import { prismaMock } from '../../../../test/mocks/prisma.mock';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { AppointmentResponse } from '../dtos/appointment.response';
import { RescheduleAppointmentDto } from '../dtos/reschedule-appointment.dto';
import { ClinicalServicesService } from '../../clinical-services/services/clinical-services.service';
import { clinicalServicesServiceMock } from '../../../../test/mocks/clinical-services/clinical-services.service.mock';
import { PetsService } from '../../pets/services/pets.service';
import { petsServiceMock } from '../../../../test/mocks/pets/pets.service.mock';
import { UsersService } from '../../users/services/users.service';
import { usersServiceMock } from '../../../../test/mocks/users/users.service.mock';
import { ScheduleConfigService } from '../../schedule/services/schedule-config.service';
import { scheduleConfigServiceMock } from '../../../../test/mocks/schedule-config/schedule-config.service.mock';
import { clinicalServiceMock } from '../../../../test/mocks/clinical-services/clinical-services.mock';
import { scheduleConfigMock } from '../../../../test/mocks/schedule-config/schedule-config.mock';
import {
  appointmentDtoMock,
  appointmentMock,
} from '../../../../test/mocks/appointments/appointment.mock';
import {
  EAppointmentStatus,
  EWeekDay,
  Prisma,
  ScheduleConfigDay,
} from '../../../../generated/prisma';

const NOW_BEFORE_ALL_TEST_DATES = new Date('2025-06-01T12:00:00Z');
const THURSDAY = new Date('2026-01-01');
const KNOWN_SUNDAY = new Date('2023-08-06T00:00:00Z');

const minutesOfDay = (hours: number, minutes = 0): number =>
  hours * 60 + minutes;
const EIGHT_AM = minutesOfDay(8);
const TEN_AM = minutesOfDay(10);
const TEN_THIRTY_AM = minutesOfDay(10, 30);
const ELEVEN_AM = minutesOfDay(11);
const SIX_PM = minutesOfDay(18);
const ONE_HOUR = 60;

describe('AppointmentsService', () => {
  let service: AppointmentsService;

  beforeAll(() => {
    jest.useFakeTimers({
      now: NOW_BEFORE_ALL_TEST_DATES,
      doNotFake: [
        'hrtime',
        'nextTick',
        'performance',
        'queueMicrotask',
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'requestIdleCallback',
        'cancelIdleCallback',
        'setImmediate',
        'clearImmediate',
        'setInterval',
        'clearInterval',
        'setTimeout',
        'clearTimeout',
      ],
    });
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: PrismaService, useValue: prismaMock },
        {
          provide: ClinicalServicesService,
          useValue: clinicalServicesServiceMock,
        },
        { provide: PetsService, useValue: petsServiceMock },
        { provide: UsersService, useValue: usersServiceMock },
        { provide: ScheduleConfigService, useValue: scheduleConfigServiceMock },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);

    prismaMock.$transaction.mockImplementation(
      (cb: (tx: typeof prismaMock) => unknown) => cb(prismaMock),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createAppointment', () => {
    it('should create an appointment successfully', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue(
        clinicalServiceMock,
      );
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );

      prismaMock.appointment.findMany.mockResolvedValue([]);

      prismaMock.appointment.create.mockResolvedValue(appointmentMock);

      const getAppointmentByIdToResponseSpy = jest
        .spyOn(service, 'getAppointmentByIdToResponse')
        .mockResolvedValue(appointmentMock as unknown as AppointmentResponse);

      const result = await service.createAppointment(appointmentDtoMock);

      expect(result).toEqual(appointmentMock);
      expect(petsServiceMock.getPetById).toHaveBeenCalledWith(
        appointmentDtoMock.petId,
      );
      expect(usersServiceMock.getUserById).toHaveBeenCalledWith(
        appointmentDtoMock.vetId,
      );
      expect(
        clinicalServicesServiceMock.validateUserCanPerformServices,
      ).toHaveBeenCalled();
      expect(
        scheduleConfigServiceMock.getScheduleConfigByVetId,
      ).toHaveBeenCalledWith(appointmentDtoMock.vetId);
      expect(prismaMock.appointment.create).toHaveBeenCalled();
      expect(getAppointmentByIdToResponseSpy).toHaveBeenCalledWith(
        appointmentMock.id,
      );
    });
    it('should throw if pet is not found', async () => {
      petsServiceMock.getPetById.mockResolvedValue(null);

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(PetErrors.NOT_FOUND);
    });
    it('should throw if vet is not found', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue(null);

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(UserErrors.VET_NOT_FOUND);
    });
    it('should throw if user is not a vet', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'RECEPCIONISTA',
      });

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(UserErrors.NOT_A_VET);
    });
    it('should throw if duplicate services are provided', async () => {
      const duplicatedDto = {
        ...appointmentDtoMock,
        services: [{ clinicalServiceId: '1' }, { clinicalServiceId: '1' }],
      };

      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });

      await expect(
        service.createAppointment(duplicatedDto),
      ).rejects.toMatchObject(AppointmentErrors.DUPLICATED_SERVICES);
    });
    it('should throw if clinical service is not found', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue(
        null,
      );

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(ClinicalServiceErrors.NOT_FOUND);
    });
    it('should throw if clinical service is not active', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue({
        ...clinicalServiceMock,
        isActive: false,
      });

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(ClinicalServiceErrors.INACTIVE);
    });
    it('should throw if schedule config is not found', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue(
        clinicalServiceMock,
      );
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        null,
      );

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(ScheduleErrors.NOT_FOUND);
    });
    it('should throw if appointment date is in the past', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue(
        clinicalServiceMock,
      );
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );

      const pastDto = { ...appointmentDtoMock, date: new Date('2000-01-01') };

      await expect(service.createAppointment(pastDto)).rejects.toMatchObject(
        AppointmentErrors.DATE_IN_PAST,
      );
    });
    it('should throw if appointment is outside of working hours', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue(
        clinicalServiceMock,
      );
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );

      const invalidTimeDto = { ...appointmentDtoMock, startTime: 0 };

      await expect(
        service.createAppointment(invalidTimeDto),
      ).rejects.toMatchObject(AppointmentErrors.INVALID_START_TIME);
    });
    it('should throw if appointment overlaps with another', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: '1' });
      usersServiceMock.getUserById.mockResolvedValue({
        id: '1',
        role: 'VETERINARIO',
      });
      clinicalServicesServiceMock.validateUserCanPerformServices.mockResolvedValue(
        undefined,
      );
      clinicalServicesServiceMock.getClinicalServiceById.mockResolvedValue(
        clinicalServiceMock,
      );
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );

      prismaMock.appointment.findMany.mockResolvedValue([
        { id: 'prev', startTime: appointmentDtoMock.startTime, duration: 60 },
      ]);

      await expect(
        service.createAppointment(appointmentDtoMock),
      ).rejects.toMatchObject(AppointmentErrors.OVERLAP);
    });
  });
  describe('rescheduleAppointment', () => {
    it('should reschedule appointment successfully', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);

      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );

      prismaMock.appointment.findMany.mockResolvedValue([]);

      const updatedAppointment = {
        ...appointmentMock,
        date: new Date('2026-01-02'),
        startTime: 600,
      };

      prismaMock.appointment.update.mockResolvedValue(updatedAppointment);

      const getAppointmentByIdToResponseSpy = jest
        .spyOn(service, 'getAppointmentByIdToResponse')
        .mockResolvedValue(
          updatedAppointment as unknown as AppointmentResponse,
        );

      const result = await service.rescheduleAppointment(appointmentMock.id, {
        newDate: new Date('2026-01-02'),
        newStartTime: 600,
      });

      expect(result).toEqual(updatedAppointment);
      expect(prismaMock.appointment.findUnique).toHaveBeenCalledWith({
        where: { id: appointmentMock.id },
        include: {
          services: {
            include: { clinicalService: true },
          },
        },
      });
      expect(
        scheduleConfigServiceMock.getScheduleConfigByVetId,
      ).toHaveBeenCalledWith(appointmentMock.vetId);
      expect(prismaMock.appointment.update).toHaveBeenCalledWith({
        where: { id: appointmentMock.id },
        data: {
          date: new Date('2026-01-02'),
          startTime: 600,
        },
        include: {
          vet: true,
          pet: {
            include: {
              owner: true,
            },
          },
          services: {
            include: {
              clinicalService: true,
            },
          },
        },
      });
      expect(getAppointmentByIdToResponseSpy).toHaveBeenCalledWith(
        appointmentMock.id,
      );
    });

    it('should keep the original startTime if only newDate is provided', async () => {
      const originalAppointment = { ...appointmentMock, startTime: 600 };
      const newDate = new Date('2026-01-05');
      const updatedAppointment = { ...originalAppointment, date: newDate };
      prismaMock.appointment.findUnique.mockResolvedValue(originalAppointment);
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );
      prismaMock.appointment.findMany.mockResolvedValue([]);
      prismaMock.appointment.update.mockResolvedValue(updatedAppointment);
      jest
        .spyOn(service, 'getAppointmentByIdToResponse')
        .mockResolvedValue(
          updatedAppointment as unknown as AppointmentResponse,
        );

      const result = await service.rescheduleAppointment(
        originalAppointment.id,
        { newDate },
      );

      expect(prismaMock.appointment.update).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: { id: originalAppointment.id },
          data: { date: newDate, startTime: 600 },
        }),
      );
      expect(result).toEqual(updatedAppointment);
    });

    it('should keep the original date if only newStartTime is provided', async () => {
      const updatedAppointment = { ...appointmentMock, startTime: 600 };
      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );
      prismaMock.appointment.findMany.mockResolvedValue([]);
      prismaMock.appointment.update.mockResolvedValue(updatedAppointment);
      jest
        .spyOn(service, 'getAppointmentByIdToResponse')
        .mockResolvedValue(
          updatedAppointment as unknown as AppointmentResponse,
        );

      const result = await service.rescheduleAppointment(appointmentMock.id, {
        newStartTime: 600,
      });

      expect(prismaMock.appointment.update).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: { id: appointmentMock.id },
          data: { date: appointmentMock.date, startTime: 600 },
        }),
      );
      expect(result).toEqual(updatedAppointment);
    });
    it('should throw if neither newDate nor newStartTime is provided', async () => {
      await expect(
        service.rescheduleAppointment('1', {} as RescheduleAppointmentDto),
      ).rejects.toMatchObject(AppointmentErrors.CHANGES_REQUIRED);
    });
    it('should throw if appointment not found', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(null);
      await expect(
        service.rescheduleAppointment('1', { newDate: new Date() }),
      ).rejects.toMatchObject(AppointmentErrors.NOT_FOUND);
    });
    it('should throw if appointment is cancelled', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue({
        ...appointmentMock,
        status: 'CANCELADO',
      });
      await expect(
        service.rescheduleAppointment('1', { newDate: new Date() }),
      ).rejects.toMatchObject(AppointmentErrors.CANCELLED);
    });
    it('should throw if new date is in the past', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        scheduleConfigMock,
      );
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      await expect(
        service.rescheduleAppointment('1', { newDate: yesterday }),
      ).rejects.toMatchObject(AppointmentErrors.DATE_IN_PAST);
    });
    it('should throw if schedule config not found', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);
      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue(
        null,
      );

      await expect(
        service.rescheduleAppointment('1', { newDate: new Date('2026-01-01') }),
      ).rejects.toMatchObject(ScheduleErrors.NOT_FOUND);
    });
    it('should throw if appointment overlaps with another', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue({
        ...appointmentMock,
        startTime: TEN_AM,
        duration: ONE_HOUR,
        date: THURSDAY,
      });

      scheduleConfigServiceMock.getScheduleConfigByVetId.mockResolvedValue({
        ...scheduleConfigMock,
        days: scheduleConfigMock.days.map((day: ScheduleConfigDay) =>
          day.weekday === service['getWeekDay'](THURSDAY)
            ? { ...day, startTime: EIGHT_AM, endTime: SIX_PM, isActive: true }
            : day,
        ),
      });

      prismaMock.appointment.findMany.mockResolvedValue([
        {
          id: 'otro-turno',
          startTime: TEN_THIRTY_AM,
          duration: ONE_HOUR,
        },
      ]);

      await expect(
        service.rescheduleAppointment(appointmentMock.id, {
          newDate: THURSDAY,
          newStartTime: TEN_AM,
        }),
      ).rejects.toMatchObject(AppointmentErrors.OVERLAP);
    });
  });
  describe('getAppointmentsByVetId', () => {
    const validVetId = '1';
    const validDate = new Date('2026-05-01');

    it('should return appointments for a valid vet and date', async () => {
      usersServiceMock.getUserById.mockResolvedValue({
        id: validVetId,
        role: 'VETERINARIO',
      });
      const appointmentsMock = [
        {
          ...appointmentMock,
          vet: { id: '1', name: 'Dr. Veterinario' },
          pet: {
            id: '1',
            name: 'Firulais',
            owner: {
              id: '10',
              name: 'Rafa',
            },
          },
          services: [
            {
              clinicalService: {
                id: 's1',
                name: 'Consulta General',
                price: 500,
                duration: 30,
              },
            },
          ],
        },
      ];
      usersServiceMock.getUserById.mockResolvedValue({
        id: validVetId,
        role: 'VETERINARIO',
      });
      prismaMock.appointment.findMany.mockResolvedValue(appointmentsMock);

      const result = await service.getAppointmentsByVetId(
        validVetId,
        validDate,
      );

      expect(usersServiceMock.getUserById).toHaveBeenCalledWith(validVetId);
      expect(prismaMock.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            vetId: validVetId,
            date: expect.objectContaining({
              gte: expect.any(Date) as Date,
              lte: expect.any(Date) as Date,
            }) as Record<string, unknown>,
          }) as Record<string, unknown>,
          orderBy: { startTime: 'asc' },
        }),
      );
      expect(result).toHaveLength(appointmentsMock.length);
    });

    it('should throw BadRequestException if date is invalid', async () => {
      await expect(
        service.getAppointmentsByVetId(validVetId, new Date('invalid-date')),
      ).rejects.toMatchObject(AppointmentErrors.INVALID_DATE);
    });

    it('should throw NotFoundException if vet not found', async () => {
      usersServiceMock.getUserById.mockResolvedValue(null);
      await expect(
        service.getAppointmentsByVetId(validVetId, validDate),
      ).rejects.toMatchObject(UserErrors.VET_NOT_FOUND);
    });

    it('should throw BadRequestException if user is not a veterinarian', async () => {
      usersServiceMock.getUserById.mockResolvedValue({
        id: validVetId,
        role: 'CLIENTE',
      });
      await expect(
        service.getAppointmentsByVetId(validVetId, validDate),
      ).rejects.toMatchObject(UserErrors.NOT_A_VET);
    });

    it('should throw NotFoundException if no appointments found', async () => {
      usersServiceMock.getUserById.mockResolvedValue({
        id: validVetId,
        role: 'VETERINARIO',
      });
      prismaMock.appointment.findMany.mockResolvedValue([]);
      await expect(
        service.getAppointmentsByVetId(validVetId, validDate),
      ).rejects.toMatchObject(AppointmentErrors.NONE_ON_DATE);
    });
  });
  describe('getAppointmentsByDate', () => {
    const validDate = new Date('2026-01-01');

    it('should return appointments for a valid date', async () => {
      const appointmentsMock = [
        {
          ...appointmentMock,
          vet: { id: '1', name: 'Dr. Veterinario' },
          pet: {
            ...appointmentMock.pet,
            owner: { id: '10', name: 'Rafa' },
          },
          services: [
            {
              clinicalService: {
                id: 's1',
                name: 'Consulta General',
                price: 500,
                duration: 30,
              },
            },
          ],
        },
      ];

      prismaMock.appointment.findMany.mockResolvedValue(appointmentsMock);

      const result = await service.getAppointmentsByDate(validDate);

      expect(prismaMock.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            date: {
              gte: expect.any(Date) as Date,
              lte: expect.any(Date) as Date,
            },
          },
          orderBy: { startTime: 'asc' },
          include: expect.any(Object) as object,
        }),
      );
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(appointmentMock.id);
    });

    it('should throw BadRequestException if date is invalid', async () => {
      await expect(
        service.getAppointmentsByDate(new Date('invalid-date')),
      ).rejects.toMatchObject(AppointmentErrors.INVALID_DATE);
    });

    it('should return empty array if no appointments found', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([]);
      const result = await service.getAppointmentsByDate(validDate);
      expect(result).toEqual([]);
    });
  });
  describe('getAppointmentsByPetId', () => {
    const petId = 'pet-1';

    it('should return appointments for a valid pet', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: petId });

      prismaMock.appointment.findMany.mockResolvedValue([
        {
          ...appointmentMock,
          vet: { id: '1', name: 'Dr. Vet' },
          pet: {
            ...appointmentMock.pet,
            owner: { id: 'owner-1', name: 'Dueño' },
          },
          services: [
            {
              clinicalService: {
                id: '1',
                name: 'Consulta',
                duration: 30,
                price: 500,
              },
            },
          ],
        },
      ]);

      const result = await service.getAppointmentsByPetId(petId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(appointmentMock.id);
      expect(petsServiceMock.getPetById).toHaveBeenCalledWith(petId);
      expect(prismaMock.appointment.findMany).toHaveBeenCalledWith({
        where: { petId },
        include: {
          vet: true,
          pet: {
            include: {
              owner: true,
            },
          },
          services: {
            include: {
              clinicalService: true,
            },
          },
        },
        orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
      });
    });

    it('should throw NotFoundException if pet does not exist', async () => {
      petsServiceMock.getPetById.mockResolvedValue(null);
      await expect(service.getAppointmentsByPetId(petId)).rejects.toMatchObject(
        PetErrors.NOT_FOUND,
      );
    });

    it('should throw NotFoundException if no appointments found', async () => {
      petsServiceMock.getPetById.mockResolvedValue({ id: petId });
      prismaMock.appointment.findMany.mockResolvedValue(null);
      await expect(service.getAppointmentsByPetId(petId)).rejects.toMatchObject(
        AppointmentErrors.NONE_FOR_PET,
      );
    });
  });
  describe('updateAppointmentStatus', () => {
    it('should update appointment status successfully', async () => {
      const appointmentId = '1';
      const newStatus = EAppointmentStatus.CANCELADO;

      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);

      const updatedAppointment = {
        ...appointmentMock,
        status: newStatus,
      };

      prismaMock.appointment.update.mockResolvedValue(updatedAppointment);
      const getAppointmentByIdToResponseSpy = jest
        .spyOn(service, 'getAppointmentByIdToResponse')
        .mockResolvedValue(
          updatedAppointment as unknown as AppointmentResponse,
        );

      const result = await service.updateAppointmentStatus(
        appointmentId,
        newStatus,
      );

      expect(result).toEqual(updatedAppointment);
      expect(prismaMock.appointment.findUnique).toHaveBeenCalledWith({
        where: { id: appointmentId },
      });
      expect(prismaMock.appointment.update).toHaveBeenCalledWith({
        where: { id: appointmentId },
        data: { status: newStatus },
        include: {
          vet: true,
          pet: { include: { owner: true } },
          services: { include: { clinicalService: true } },
        },
      });
      expect(getAppointmentByIdToResponseSpy).toHaveBeenCalledWith(
        appointmentId,
      );
    });
    it('should throw BadRequestException if status is invalid', async () => {
      await expect(
        service.updateAppointmentStatus('1', 'INVALIDO' as EAppointmentStatus),
      ).rejects.toMatchObject(AppointmentErrors.INVALID_STATUS);
    });

    it('should throw NotFoundException if appointment does not exist', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(null);
      await expect(
        service.updateAppointmentStatus('1', EAppointmentStatus.COMPLETO),
      ).rejects.toMatchObject(AppointmentErrors.NOT_FOUND);
    });

    it('should throw NotFoundException if update fails', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);
      prismaMock.appointment.update.mockResolvedValue(null);

      await expect(
        service.updateAppointmentStatus('1', EAppointmentStatus.COMPLETO),
      ).rejects.toMatchObject(AppointmentErrors.STATUS_UPDATE_FAILED);
    });
  });

  describe('reactivating a cancelled appointment', () => {
    const cancelledAppointment = {
      ...appointmentMock,
      status: EAppointmentStatus.CANCELADO,
      duration: ONE_HOUR,
    };
    const takenSlot = {
      startTime: cancelledAppointment.startTime,
      duration: cancelledAppointment.duration,
    };

    beforeEach(() => {
      jest.clearAllMocks();
      prismaMock.appointment.findUnique.mockResolvedValue(cancelledAppointment);
      prismaMock.appointment.update.mockResolvedValue(appointmentMock);
      jest
        .spyOn(service, 'getAppointmentByIdToResponse')
        .mockResolvedValue(appointmentMock as unknown as AppointmentResponse);
    });

    it('should reject it when the slot is taken', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([takenSlot]);

      await expect(
        service.updateAppointmentStatus('1', EAppointmentStatus.PENDIENTE),
      ).rejects.toMatchObject(AppointmentErrors.OVERLAP);
      expect(prismaMock.appointment.update).not.toHaveBeenCalled();
    });

    it('should reactivate it when the slot is free', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([]);

      await service.updateAppointmentStatus('1', EAppointmentStatus.PENDIENTE);

      expect(prismaMock.appointment.update).toHaveBeenCalled();
    });

    it('should not check overlaps when it stays cancelled', async () => {
      await service.updateAppointmentStatus('1', EAppointmentStatus.CANCELADO);

      expect(prismaMock.appointment.findMany).not.toHaveBeenCalled();
    });
  });

  describe('validateAvailability', () => {
    it('should pass validation if all conditions are met', () => {
      const date = THURSDAY;
      const startTime = 600;
      const duration = 60;

      expect(() =>
        service['validateAvailability'](
          scheduleConfigMock,
          date,
          startTime,
          duration,
        ),
      ).not.toThrow();
    });

    it('should throw NotFoundException if dayConfig is not found', () => {
      const date = THURSDAY;
      const weekday = service['getWeekDay'](date);

      const customConfig = {
        ...scheduleConfigMock,
        days: scheduleConfigMock.days.filter((d) => d.weekday !== weekday),
      };

      expect(() =>
        service['validateAvailability'](customConfig, date, 600, 60),
      ).toThrow(ScheduleErrors.NOT_FOUND.message);
    });

    it('should throw BadRequestException if day is inactive', () => {
      const date = THURSDAY;
      const weekday = service['getWeekDay'](date);

      const config = {
        ...scheduleConfigMock,
        days: scheduleConfigMock.days.map((d) =>
          d.weekday === weekday ? { ...d, isActive: false } : d,
        ),
      };

      expect(() =>
        service['validateAvailability'](config, date, 600, 60),
      ).toThrow(AppointmentErrors.VET_UNAVAILABLE.message);
    });

    it('should throw BadRequestException if startTime is before day startTime', () => {
      const date = new Date('2026-01-01');
      expect(() =>
        service['validateAvailability'](scheduleConfigMock, date, 300, 60),
      ).toThrow(AppointmentErrors.INVALID_START_TIME.message);
    });

    it('should throw BadRequestException if endTime exceeds day endTime', () => {
      const date = new Date('2026-01-01');
      expect(() =>
        service['validateAvailability'](scheduleConfigMock, date, 1050, 60),
      ).toThrow(AppointmentErrors.EXCEEDS_WORKDAY.message);
    });
  });

  describe('validateNoOverlap', () => {
    const vetId = 'vet-1';
    const date = new Date('2026-01-01');
    const duration = 60;
    const prismaClient = prismaMock as unknown as Prisma.TransactionClient;

    it('should search every appointment of the day', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([]);
      const noon = new Date(2026, 0, 1, 12, 0);

      await service['validateNoOverlap'](
        prismaClient,
        vetId,
        noon,
        TEN_AM,
        duration,
      );

      expect(prismaMock.appointment.findMany).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: {
            vetId,
            date: {
              gte: new Date(2026, 0, 1, 0, 0, 0, 0),
              lte: new Date(2026, 0, 1, 23, 59, 59, 999),
            },
            status: { not: EAppointmentStatus.CANCELADO },
          },
        }),
      );
      expect(noon).toEqual(new Date(2026, 0, 1, 12, 0));
    });

    it('should leave out the excluded appointment', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([]);
      const appointmentId = 'appointment-1';

      await service['validateNoOverlap'](
        prismaClient,
        vetId,
        date,
        TEN_AM,
        duration,
        appointmentId,
      );

      const [query] = prismaMock.appointment.findMany.mock.lastCall as [
        { where: { id?: unknown } },
      ];
      expect(query.where.id).toEqual({ not: appointmentId });
    });

    it('should pass if there are no existing appointments', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([]);

      await expect(
        service['validateNoOverlap'](prismaClient, vetId, date, 600, duration),
      ).resolves.not.toThrow();
    });

    it('should throw if new appointment overlaps with an existing one', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([
        { startTime: TEN_AM, duration: ONE_HOUR },
      ]);

      await expect(
        service['validateNoOverlap'](
          prismaClient,
          vetId,
          date,
          TEN_THIRTY_AM,
          duration,
        ),
      ).rejects.toMatchObject(AppointmentErrors.OVERLAP);
    });

    it('should pass if new appointment is just after existing one', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([
        { startTime: TEN_AM, duration: ONE_HOUR },
      ]);

      await expect(
        service['validateNoOverlap'](
          prismaClient,
          vetId,
          date,
          ELEVEN_AM,
          duration,
        ),
      ).resolves.not.toThrow();
    });

    it('should pass if new appointment is just before existing one', async () => {
      prismaMock.appointment.findMany.mockResolvedValue([
        { startTime: ELEVEN_AM, duration: ONE_HOUR },
      ]);

      await expect(
        service['validateNoOverlap'](
          prismaClient,
          vetId,
          date,
          TEN_AM,
          duration,
        ),
      ).resolves.not.toThrow();
    });
  });

  describe('getWeekDay', () => {
    it('should correctly map JS Date.getDay() to EWeekDay', () => {
      const daysJs = [0, 1, 2, 3, 4, 5, 6];
      const expectedEWeekDays = [
        EWeekDay.DOMINGO,
        EWeekDay.LUNES,
        EWeekDay.MARTES,
        EWeekDay.MIERCOLES,
        EWeekDay.JUEVES,
        EWeekDay.VIERNES,
        EWeekDay.SABADO,
      ];

      daysJs.forEach((jsDay, index) => {
        const testDate = new Date(KNOWN_SUNDAY);
        testDate.setDate(
          KNOWN_SUNDAY.getDate() + ((jsDay + 7 - KNOWN_SUNDAY.getDay()) % 7),
        );

        const result = service['getWeekDay'](testDate);
        expect(result).toBe(expectedEWeekDays[index]);
      });
    });
  });
  describe('getAppointmentById', () => {
    it('should return appointment if found', async () => {
      const appointmentMock = { id: '1', date: new Date(), startTime: 600 };

      prismaMock.appointment.findUnique.mockResolvedValue(appointmentMock);

      const result = await service.getAppointmentById('1');

      expect(result).toEqual(appointmentMock);
      expect(prismaMock.appointment.findUnique).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should throw NotFoundException if appointment not found', async () => {
      prismaMock.appointment.findUnique.mockResolvedValue(null);

      await expect(service.getAppointmentById('2')).rejects.toMatchObject(
        AppointmentErrors.NOT_FOUND,
      );
    });
  });
});
