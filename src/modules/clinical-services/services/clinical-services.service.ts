import { AppException } from '../../../common/errors/app.exception';
import { UserErrors } from '../../users/errors/users.errors';
import { ClinicalServiceErrors } from '../errors/clinical-services.errors';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { CreateClinicalServiceDto } from '../dtos/create-clinical-service.dto';
import { ClinicalServiceResponse } from '../dtos/clinical-service.response';
import { ClinicalService, EUserRole } from '../../../../generated/prisma';
import { clinicalServiceToClinicalServiceResponse } from '../mappers/clinical-service.mapper';
import { UpdateClinicalServiceDto } from '../dtos/update-clinical-service.dto';

@Injectable()
export class ClinicalServicesService {
  constructor(private readonly prisma: PrismaService) {}

  async createClinicalService(
    request: CreateClinicalServiceDto,
  ): Promise<ClinicalServiceResponse> {
    const clinicalService = await this.getClinicalServiceByName(request.name);
    if (clinicalService) {
      throw new AppException(ClinicalServiceErrors.ALREADY_EXISTS);
    }
    const newClinicalService = await this.prisma.clinicalService.create({
      data: {
        name: request.name,
        description: request.description,
        price: request.price,
        duration: request.duration,
        isActive: request.isActive,
      },
    });

    await this.initializeClinicalServiceUser(newClinicalService.id);

    return clinicalServiceToClinicalServiceResponse(newClinicalService);
  }

  async getAllClinicalServices(): Promise<ClinicalServiceResponse[]> {
    const clinicalServices = await this.prisma.clinicalService.findMany();
    return clinicalServices.map(clinicalServiceToClinicalServiceResponse);
  }

  async getClinicalServiceByName(
    name: string,
  ): Promise<ClinicalService | null> {
    return this.prisma.clinicalService.findUnique({
      where: {
        name: name,
      },
    });
  }

  async updateClinicalService(
    request: UpdateClinicalServiceDto,
  ): Promise<ClinicalServiceResponse> {
    const clinicalService = await this.getClinicalServiceById(request.id);
    if (!clinicalService) {
      throw new AppException(ClinicalServiceErrors.DOES_NOT_EXIST);
    }

    if (request.name !== undefined) {
      const existsByName = await this.getClinicalServiceByName(request.name);
      if (existsByName && existsByName.id !== request.id) {
        throw new AppException(ClinicalServiceErrors.NAME_TAKEN);
      }
    }

    const dataToUpdate: Partial<ClinicalService> = {};
    if (request.name !== undefined) dataToUpdate.name = request.name;
    if (request.description !== undefined)
      dataToUpdate.description = request.description;
    if (request.price !== undefined) dataToUpdate.price = request.price;
    if (request.duration !== undefined)
      dataToUpdate.duration = request.duration;
    if (request.isActive !== undefined)
      dataToUpdate.isActive = request.isActive;

    const updatedClinicalService = await this.prisma.clinicalService.update({
      where: { id: clinicalService.id },
      data: dataToUpdate,
    });

    return clinicalServiceToClinicalServiceResponse(updatedClinicalService);
  }

  async deleteClinicalService(id: string): Promise<void> {
    const clinicalService = await this.getClinicalServiceById(id);
    if (!clinicalService) {
      throw new AppException(ClinicalServiceErrors.DOES_NOT_EXIST);
    }
    await this.prisma.clinicalService.delete({
      where: { id: clinicalService.id },
    });
    return;
  }

  async getClinicalServiceById(id: string): Promise<ClinicalService | null> {
    return this.prisma.clinicalService.findUnique({
      where: { id: id },
    });
  }

  async toggleUserClinicalService(userId: string, clinicalServiceId: string) {
    const userClinicalService =
      await this.prisma.userClinicalService.findUnique({
        where: {
          userId_clinicalServiceId: {
            userId,
            clinicalServiceId,
          },
        },
      });
    if (!userClinicalService)
      throw new AppException(ClinicalServiceErrors.NOT_ENABLED);
    const newIsActive = !userClinicalService.isActive;
    const updated = await this.prisma.userClinicalService.update({
      where: {
        userId_clinicalServiceId: {
          userId,
          clinicalServiceId,
        },
      },
      data: {
        isActive: newIsActive,
      },
    });

    return updated;
  }

  async validateUserCanPerformServices(userId: string, serviceIds: string[]) {
    for (const serviceId of serviceIds) {
      const userService = await this.prisma.userClinicalService.findUnique({
        where: {
          userId_clinicalServiceId: {
            userId,
            clinicalServiceId: serviceId,
          },
        },
      });

      if (!userService || !userService.isActive) {
        throw new AppException(ClinicalServiceErrors.NOT_ENABLED_BY_ID, {
          serviceId,
        });
      }
    }
  }

  async count(): Promise<number> {
    return this.prisma.clinicalService.count();
  }

  async bulkCreate(services: CreateClinicalServiceDto[]): Promise<void> {
    await this.prisma.clinicalService.createMany({
      data: services,
    });

    console.log('Servicios creados exitosamente');
  }

  async initializeUserClinicalServices(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppException(UserErrors.DOES_NOT_EXIST);

    const clinicalServices = await this.prisma.clinicalService.findMany({
      where: { isActive: true },
    });

    const relations = clinicalServices.map((service) => ({
      userId,
      clinicalServiceId: service.id,
      isActive: false,
    }));

    await this.prisma.userClinicalService.createMany({
      data: relations,
      skipDuplicates: true,
    });
  }

  async initializeClinicalServiceUser(clinicalServiceId: string) {
    const clinicalService =
      await this.getClinicalServiceById(clinicalServiceId);
    if (!clinicalService)
      throw new AppException(ClinicalServiceErrors.DOES_NOT_EXIST);

    const users = await this.prisma.user.findMany({
      where: { role: EUserRole.VETERINARIO },
    });

    const relations = users.map((user) => ({
      userId: user.id,
      clinicalServiceId: clinicalServiceId,
      isActive: false,
    }));

    await this.prisma.userClinicalService.createMany({
      data: relations,
      skipDuplicates: true,
    });
  }
}
