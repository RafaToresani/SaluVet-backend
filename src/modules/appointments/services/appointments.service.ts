import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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
    if (!pet) throw new NotFoundException('Mascota no encontrada');

    const vet = await this.usersService.getUserById(vetId);
    if (!vet) throw new NotFoundException('Veterinario no encontrado');
    if (vet.role !== EUserRole.VETERINARIO)
      throw new BadRequestException('El usuario no es un veterinario');

    let duration = 0;
    let totalPrice = 0;
    if (extraTime) duration += extraTime;
    if (extraPrice) totalPrice += extraPrice;

    const serviceIds = services.map((s) => s.clinicalServiceId);
    const uniqueServiceIds = new Set(serviceIds);

    if (uniqueServiceIds.size !== serviceIds.length) {
      throw new BadRequestException('No se permiten servicios duplicados');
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
        throw new NotFoundException('Servicio no encontrado');
      if (!clinicalService.isActive)
        throw new BadRequestException('El servicio no está activo');
      duration += clinicalService.duration;
      totalPrice += clinicalService.price;
      clinicalServices.push(clinicalService);
    }

    const scheduleConfig =
      await this.scheduleConfigService.getScheduleConfigByVetId(vetId);
    if (!scheduleConfig)
      throw new NotFoundException('Configuración de agenda no encontrada');

    if (date < new Date())
      throw new BadRequestException(
        'La fecha de la cita no puede ser en el pasado',
      );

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

    if (!appointment) throw new NotFoundException('Error al crear la cita');

    return await this.getAppointmentByIdToResponse(appointment.id);
  }

  async rescheduleAppointment(
    id: string,
    request: RescheduleAppointmentDto,
  ): Promise<AppointmentResponse> {
    const { newDate, newStartTime } = request;
    if (!newDate && !newStartTime)
      throw new BadRequestException('Debe enviar al menos una modificación');

    const { vetId } = await this.getReschedulableAppointment(id);

    const scheduleConfig =
      await this.scheduleConfigService.getScheduleConfigByVetId(vetId);

    const updated = await this.withVetLock(vetId, async (tx) => {
      const appointment = await this.getReschedulableAppointment(id, tx);
      const finalDate = newDate ?? appointment.date;
      const finalStartTime = newStartTime ?? appointment.startTime;
      const { duration } = appointment;

      if (finalDate < new Date())
        throw new BadRequestException('No se puede reprogramar al pasado');

      if (!scheduleConfig)
        throw new NotFoundException('Configuración de agenda no encontrada');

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

    if (!updated) throw new NotFoundException('Error al reprogramar la cita');

    return await this.getAppointmentByIdToResponse(updated.id);
  }

  async getAppointmentsByVetId(
    vetId: string,
    dateStr: Date,
  ): Promise<AppointmentResponse[]> {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException('Fecha inválida');
    }
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    const vet = await this.usersService.getUserById(vetId);
    if (!vet) throw new NotFoundException('Veterinario no encontrado');
    if (vet.role !== EUserRole.VETERINARIO)
      throw new BadRequestException('El usuario no es un veterinario');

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
      throw new NotFoundException(
        'No se encontraron citas en la fecha especificada',
      );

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
    if (!appointment) throw new NotFoundException('Cita no encontrada');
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
      throw new BadRequestException('Fecha inválida');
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
    if (!pet) throw new NotFoundException('Mascota no encontrada');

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

    if (!appointments)
      throw new NotFoundException('No se encontraron citas para esta mascota');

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
      throw new BadRequestException('Estado inválido');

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
      throw new NotFoundException('Error al actualizar el estado de la cita');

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
    if (!dayConfig)
      throw new NotFoundException('Configuración de agenda no encontrada');

    if (!dayConfig.isActive)
      throw new BadRequestException(
        'El veterinario no está disponible en este día',
      );

    if (startTime < dayConfig.startTime)
      throw new BadRequestException('El horario de inicio no es válido');

    if (startTime + duration > dayConfig.endTime)
      throw new BadRequestException(
        'La duración de la cita supera el horario de fin de la jornada',
      );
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

    if (!appointment) throw new NotFoundException('Turno no encontrado');

    if (appointment.status === EAppointmentStatus.CANCELADO)
      throw new BadRequestException(
        'No se puede reprogramar un turno cancelado',
      );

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
      throw new BadRequestException(
        'Ya existe un turno que se solapa con el horario solicitado',
      );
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
    if (!appointment) throw new NotFoundException('Cita no encontrada');
    return appointment;
  }
}
