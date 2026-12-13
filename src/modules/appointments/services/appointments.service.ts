import { AppException } from '../../../common/errors/app.exception';
import { UserErrors } from '../../users/errors/users.errors';
import { PetErrors } from '../../pets/errors/pets.errors';
import { ClinicalServiceErrors } from '../../clinical-services/errors/clinical-services.errors';
import { ScheduleErrors } from '../../schedule/errors/schedule.errors';
import { AppointmentErrors } from '../errors/appointments.errors';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { CreateAppointmentDto } from '../dtos/create-appointment.dto';
import { PetsService } from '../../pets/services/pets.service';
import { UsersService } from '../../users/services/users.service';
import {
  Appointment,
  ClinicalService,
  EAppointmentStatus,
  EUserRole,
  EWeekDay,
  Owner,
  Pet,
  Prisma,
  ScheduleConfig,
  ScheduleConfigDay,
  User,
} from '../../../../generated/prisma';
import { ClinicalServicesService } from '../../clinical-services/services/clinical-services.service';
import { ScheduleConfigService } from '../../schedule/services/schedule-config.service';
import { AppointmentResponse } from '../dtos/appointment.response';
import { appointmentToAppointmentResponse } from '../mappers/appointment.mapper';
import { RescheduleAppointmentDto } from '../dtos/reschedule-appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly petsService: PetsService,
    private readonly usersService: UsersService,
    private readonly clinicalServicesService: ClinicalServicesService,
    private readonly scheduleConfigService: ScheduleConfigService,
  ) {}

  async createAppointment(
    request: CreateAppointmentDto,
  ): Promise<AppointmentResponse> {
    const {
      petId,
      vetId,
      description,
      services,
      extraTime,
      extraTimeReason,
      extraPrice,
      extraPriceReason,
      date,
      startTime,
    } = request;

    const pet = await this.petsService.getPetById(petId);
    if (!pet) throw new AppException(PetErrors.NOT_FOUND);

    const vet = await this.usersService.getUserById(vetId);
    if (!vet) throw new AppException(UserErrors.VET_NOT_FOUND);
    if (vet.role !== EUserRole.VETERINARIO)
      throw new AppException(UserErrors.NOT_A_VET);

    let duration = 0;
    let totalPrice = 0;
    if (extraTime) duration += extraTime;
    if (extraPrice) totalPrice += extraPrice;

    const serviceIds = services.map((s) => s.clinicalServiceId);
    const uniqueServiceIds = new Set(serviceIds);

    if (uniqueServiceIds.size !== serviceIds.length) {
      throw new AppException(AppointmentErrors.DUPLICATED_SERVICES);
    }

    await this.clinicalServicesService.validateUserCanPerformServices(
      vetId,
      serviceIds,
    );
    const clinicalServices: ClinicalService[] = [];
    for (const service of services) {
      const clinicalService =
        await this.clinicalServicesService.getClinicalServiceById(
          service.clinicalServiceId,
        );
      if (!clinicalService)
        throw new AppException(ClinicalServiceErrors.NOT_FOUND);
      if (!clinicalService.isActive)
        throw new AppException(ClinicalServiceErrors.INACTIVE);
      duration += clinicalService.duration;
      totalPrice += clinicalService.price;
      clinicalServices.push(clinicalService);
    }

    const scheduleConfig =
      await this.scheduleConfigService.getScheduleConfigByVetId(vetId);
    if (!scheduleConfig) throw new AppException(ScheduleErrors.NOT_FOUND);

    if (date < new Date())
      throw new AppException(AppointmentErrors.DATE_IN_PAST);

    this.validateAvailability(scheduleConfig, date, startTime, duration);
    const appointment = await this.withVetLock(vetId, async (tx) => {
      await this.validateNoOverlap(tx, vetId, date, startTime, duration);

      return tx.appointment.create({
        data: {
          petId,
          vetId,
          description: description ?? null,
          date,
          startTime,
          duration,
          extraTime: extraTime ?? null,
          extraTimeReason: extraTimeReason ?? null,
          extraPrice: extraPrice ?? null,
          extraPriceReason: extraPriceReason ?? null,
          totalPrice,
          status: EAppointmentStatus.PENDIENTE,
          services: {
            create: clinicalServices.map((cs) => ({
              clinicalServiceId: cs.id,
            })),
          },
        },
        include: {
          services: true,
          pet: true,
          vet: true,
        },
      });
    });

    if (!appointment) throw new AppException(AppointmentErrors.CREATION_FAILED);

    return await this.getAppointmentByIdToResponse(appointment.id);
  }

  async rescheduleAppointment(
    id: string,
    request: RescheduleAppointmentDto,
  ): Promise<AppointmentResponse> {
    const { newDate, newStartTime } = request;
    if (!newDate && !newStartTime)
      throw new AppException(AppointmentErrors.CHANGES_REQUIRED);

    const { vetId } = await this.getReschedulableAppointment(id);

    const scheduleConfig =
      await this.scheduleConfigService.getScheduleConfigByVetId(vetId);

    const updated = await this.withVetLock(vetId, async (tx) => {
      const appointment = await this.getReschedulableAppointment(id, tx);
      const finalDate = newDate ?? appointment.date;
      const finalStartTime = newStartTime ?? appointment.startTime;
      const { duration } = appointment;

      if (finalDate < new Date())
        throw new AppException(AppointmentErrors.DATE_IN_PAST);

      if (!scheduleConfig) throw new AppException(ScheduleErrors.NOT_FOUND);

      this.validateAvailability(
        scheduleConfig,
        finalDate,
        finalStartTime,
        duration,
      );

      await this.validateNoOverlap(
        tx,
        vetId,
        finalDate,
        finalStartTime,
        duration,
        id,
      );

      return tx.appointment.update({
        where: { id },
        data: {
          date: finalDate,
          startTime: finalStartTime,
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
    });

    if (!updated) throw new AppException(AppointmentErrors.RESCHEDULE_FAILED);

    return await this.getAppointmentByIdToResponse(updated.id);
  }

  async getAppointmentsByVetId(
    vetId: string,
    dateStr: Date,
  ): Promise<AppointmentResponse[]> {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new AppException(AppointmentErrors.INVALID_DATE);
    }
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    const vet = await this.usersService.getUserById(vetId);
    if (!vet) throw new AppException(UserErrors.VET_NOT_FOUND);
    if (vet.role !== EUserRole.VETERINARIO)
      throw new AppException(UserErrors.NOT_A_VET);

    const appointments = await this.prisma.appointment.findMany({
      where: { vetId, date: { gte: start, lte: end } },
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
      orderBy: {
        startTime: 'asc',
      },
    });

    if (appointments.length === 0)
      throw new AppException(AppointmentErrors.NONE_ON_DATE);

    return appointments.map((appointment) =>
      appointmentToAppointmentResponse(
        appointment as Appointment & {
          vet: User;
          pet: Pet & { owner: Owner };
          services: {
            clinicalService: ClinicalService;
          }[];
        },
      ),
    );
  }

  async getAppointmentByIdToResponse(id: string): Promise<AppointmentResponse> {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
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
    if (!appointment) throw new AppException(AppointmentErrors.NOT_FOUND);
    return appointmentToAppointmentResponse(
      appointment as Appointment & {
        vet: User;
        pet: Pet & { owner: Owner };
        services: {
          clinicalService: ClinicalService;
        }[];
      },
    );
  }

  async getAppointmentsByDate(dateStr: Date): Promise<AppointmentResponse[]> {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new AppException(AppointmentErrors.INVALID_DATE);
    }
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    const appointments = await this.prisma.appointment.findMany({
      where: {
        date: {
          gte: start,
          lte: end,
        },
      },
      orderBy: {
        startTime: 'asc',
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
    return appointments.map((appointment) =>
      appointmentToAppointmentResponse(
        appointment as Appointment & {
          vet: User;
          pet: Pet & { owner: Owner };
          services: {
            clinicalService: ClinicalService;
          }[];
        },
      ),
    );
  }

  async getAppointmentsByPetId(petId: string): Promise<AppointmentResponse[]> {
    const pet = await this.petsService.getPetById(petId);
    if (!pet) throw new AppException(PetErrors.NOT_FOUND);

    const appointments = await this.prisma.appointment.findMany({
      where: { petId: pet.id },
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
      orderBy: [
        {
          date: 'desc',
        },
        {
          startTime: 'desc',
        },
      ],
    });

    if (!appointments) throw new AppException(AppointmentErrors.NONE_FOR_PET);

    return appointments.map((appointment) =>
      appointmentToAppointmentResponse(
        appointment as Appointment & {
          vet: User;
          pet: Pet & { owner: Owner };
          services: {
            clinicalService: ClinicalService;
          }[];
        },
      ),
    );
  }

  async updateAppointmentStatus(
    id: string,
    status: EAppointmentStatus,
  ): Promise<AppointmentResponse> {
    if (!Object.values(EAppointmentStatus).includes(status))
      throw new AppException(AppointmentErrors.INVALID_STATUS);

    const { vetId } = await this.getAppointmentById(id);

    const updated = await this.withVetLock(vetId, async (tx) => {
      const appointment = await this.getAppointmentById(id, tx);
      const isReactivation =
        appointment.status === EAppointmentStatus.CANCELADO &&
        status !== EAppointmentStatus.CANCELADO;

      if (isReactivation)
        await this.validateNoOverlap(
          tx,
          vetId,
          appointment.date,
          appointment.startTime,
          appointment.duration,
          id,
        );

      return tx.appointment.update({
        where: { id },
        data: { status },
        include: {
          vet: true,
          pet: { include: { owner: true } },
          services: { include: { clinicalService: true } },
        },
      });
    });

    if (!updated)
      throw new AppException(AppointmentErrors.STATUS_UPDATE_FAILED);

    return await this.getAppointmentByIdToResponse(updated.id);
  }

  private validateAvailability(
    scheduleConfig: ScheduleConfig & { days: ScheduleConfigDay[] },
    date: Date,
    startTime: number,
    duration: number,
  ) {
    const weekDay = this.getWeekDay(date);

    const dayConfig = scheduleConfig.days.find(
      (day) => day.weekday === weekDay,
    );
    if (!dayConfig) throw new AppException(ScheduleErrors.NOT_FOUND);

    if (!dayConfig.isActive)
      throw new AppException(AppointmentErrors.VET_UNAVAILABLE);

    if (startTime < dayConfig.startTime)
      throw new AppException(AppointmentErrors.INVALID_START_TIME);

    if (startTime + duration > dayConfig.endTime)
      throw new AppException(AppointmentErrors.EXCEEDS_WORKDAY);
  }

  private withVetLock<T>(
    vetId: string,
    work: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${vetId} FOR UPDATE`;
      return work(tx);
    });
  }

  private async getReschedulableAppointment(
    id: string,
    client: Prisma.TransactionClient = this.prisma,
  ) {
    const appointment = await client.appointment.findUnique({
      where: { id },
      include: {
        services: {
          include: { clinicalService: true },
        },
      },
    });

    if (!appointment) throw new AppException(AppointmentErrors.NOT_FOUND);

    if (appointment.status === EAppointmentStatus.CANCELADO)
      throw new AppException(AppointmentErrors.CANCELLED);

    return appointment;
  }

  private async validateNoOverlap(
    client: Prisma.TransactionClient,
    vetId: string,
    date: Date,
    startTime: number,
    duration: number,
    excludedAppointmentId?: string,
  ) {
    const endTime = startTime + duration;
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const sameDayAppointments = await client.appointment.findMany({
      where: {
        vetId,
        date: { gte: startOfDay, lte: endOfDay },
        ...(excludedAppointmentId && { id: { not: excludedAppointmentId } }),
        status: {
          not: EAppointmentStatus.CANCELADO,
        },
      },
      select: {
        startTime: true,
        duration: true,
      },
    });

    const overlap = sameDayAppointments.some((app) => {
      const appStart = app.startTime;
      const appEnd = app.startTime + app.duration;
      return startTime < appEnd && appStart < endTime;
    });

    if (overlap) {
      throw new AppException(AppointmentErrors.OVERLAP);
    }
  }

  private getWeekDay(date: Date): EWeekDay {
    const jsToEWeekDayMap = [
      EWeekDay.DOMINGO,
      EWeekDay.LUNES,
      EWeekDay.MARTES,
      EWeekDay.MIERCOLES,
      EWeekDay.JUEVES,
      EWeekDay.VIERNES,
      EWeekDay.SABADO,
    ];

    const eWeekDay = jsToEWeekDayMap[date.getDay()];
    return eWeekDay;
  }

  async getAppointmentById(
    id: string,
    client: Prisma.TransactionClient = this.prisma,
  ): Promise<Appointment> {
    const appointment = await client.appointment.findUnique({
      where: { id },
    });
    if (!appointment) throw new AppException(AppointmentErrors.NOT_FOUND);
    return appointment;
  }
}
