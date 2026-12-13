import { AppException } from '../../../common/errors/app.exception';
import { UserErrors } from '../../users/errors/users.errors';
import { ScheduleErrors } from '../errors/schedule.errors';
import { Injectable } from '@nestjs/common';
import {
  EUserRole,
  EWeekDay,
  ScheduleConfig,
  ScheduleConfigDay,
  User,
} from '../../../../generated/prisma';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { ScheduleConfigResponse } from '../dtos/schedule-config.response';
import { scheduleConfigToScheduleConfigResponse } from '../mappers/schedule-config.mapper';
import {
  UpdateScheduleConfigDayDto,
  UpdateScheduleConfigDto,
} from '../dtos/update-schedule-config.dto';

@Injectable()
export class ScheduleConfigService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async initializeScheduleConfig(vetId: string): Promise<ScheduleConfig> {
    const existingConfig = await this.prisma.scheduleConfig.findUnique({
      where: { vetId },
    });

    if (existingConfig) {
      throw new AppException(ScheduleErrors.ALREADY_EXISTS);
    }

    return this.prisma.$transaction(async (tx) => {
      const scheduleConfig = await tx.scheduleConfig.create({
        data: { vetId },
      });

      const daysData = Object.values(EWeekDay).map((weekday) => ({
        scheduleId: scheduleConfig.id,
        weekday,
        startTime: this.configService.get('scheduleConfig.startTime') * 60,
        endTime: this.configService.get('scheduleConfig.endTime') * 60,
      }));

      await Promise.all(
        daysData.map((day) => tx.scheduleConfigDay.create({ data: day })),
      );

      return tx.scheduleConfig.findUniqueOrThrow({
        where: { id: scheduleConfig.id },
        include: { days: true },
      });
    });
  }

  async updateScheduleConfig(
    vetId: string,
    request: UpdateScheduleConfigDto,
  ): Promise<ScheduleConfigResponse> {
    const userFound = await this.userExists(vetId);
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    if (userFound.role !== EUserRole.VETERINARIO)
      throw new AppException(UserErrors.NOT_A_VET_FORBIDDEN);
    const scheduleConfig = await this.prisma.scheduleConfig.findUnique({
      where: { vetId },
      include: { days: true },
    });
    if (!scheduleConfig) throw new AppException(ScheduleErrors.NOT_FOUND);

    const daysToUpdate = request.days;

    const updateOperations: Promise<ScheduleConfigDay>[] = [];

    for (const dayToUpdate of daysToUpdate || []) {
      const dayFound = scheduleConfig.days.find(
        (day) => day.weekday === dayToUpdate.weekday,
      );
      if (!dayFound)
        throw new AppException(ScheduleErrors.DAY_NOT_FOUND, {
          weekday: dayToUpdate.weekday,
        });

      this.validateDayUpdate(dayToUpdate, dayFound);

      const updateData: Partial<ScheduleConfigDay> = {};

      if (typeof dayToUpdate.isActive === 'boolean') {
        updateData.isActive = dayToUpdate.isActive;
      }
      if (typeof dayToUpdate.startTime === 'number') {
        updateData.startTime = dayToUpdate.startTime;
      }
      if (typeof dayToUpdate.endTime === 'number') {
        updateData.endTime = dayToUpdate.endTime;
      }

      updateOperations.push(
        this.prisma.scheduleConfigDay.update({
          where: { id: dayFound.id },
          data: updateData,
        }),
      );
    }

    await Promise.all(updateOperations);

    const updatedConfig = await this.prisma.scheduleConfig.findUnique({
      where: { vetId },
      include: { days: true },
    });

    return scheduleConfigToScheduleConfigResponse(
      updatedConfig as ScheduleConfig & { days: ScheduleConfigDay[] },
    );
  }

  async getScheduleConfig(vetId: string): Promise<ScheduleConfigResponse> {
    const userFound = await this.userExists(vetId);
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    if (userFound.role !== EUserRole.VETERINARIO)
      throw new AppException(UserErrors.NOT_A_VET_FORBIDDEN);
    const scheduleConfig = await this.prisma.scheduleConfig.findUnique({
      where: { vetId },
      include: { days: true },
    });
    if (!scheduleConfig) throw new AppException(ScheduleErrors.NOT_FOUND);
    return scheduleConfigToScheduleConfigResponse(
      scheduleConfig as ScheduleConfig & { days: ScheduleConfigDay[] },
    );
  }

  async userExists(vetId: string): Promise<User | null> {
    const userFound = await this.prisma.user.findUnique({
      where: { id: vetId },
    });
    return userFound;
  }

  private validateDayUpdate(
    dayToUpdate: UpdateScheduleConfigDayDto,
    currentDay: ScheduleConfigDay,
  ) {
    const { startTime, endTime, weekday } = dayToUpdate;

    const newStart =
      typeof startTime === 'number' ? startTime : currentDay.startTime;
    const newEnd = typeof endTime === 'number' ? endTime : currentDay.endTime;

    const MAX_MINUTES_IN_DAY = 1440;

    if (newStart < 0 || newStart > MAX_MINUTES_IN_DAY) {
      throw new AppException(ScheduleErrors.START_OUT_OF_RANGE, {
        weekday,
        max: MAX_MINUTES_IN_DAY,
      });
    }

    if (newEnd < 0 || newEnd > MAX_MINUTES_IN_DAY) {
      throw new AppException(ScheduleErrors.END_OUT_OF_RANGE, {
        weekday,
        max: MAX_MINUTES_IN_DAY,
      });
    }

    if (newStart >= newEnd) {
      throw new AppException(ScheduleErrors.START_NOT_BEFORE_END, { weekday });
    }
  }

  async getScheduleConfigByVetId(
    vetId: string,
  ): Promise<(ScheduleConfig & { days: ScheduleConfigDay[] }) | null> {
    const scheduleConfig = await this.prisma.scheduleConfig.findUnique({
      where: { vetId },
      include: { days: true },
    });
    return scheduleConfig;
  }
}
