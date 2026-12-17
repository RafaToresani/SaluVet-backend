import { AppException } from '../../../common/errors/app.exception';
import { OwnerErrors } from '../errors/owners.errors';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { CreateOwnerDto } from '../dtos/create-owner.dto';
import { Owner, Prisma } from '../../../../generated/prisma';
import { OwnerResponse } from '../dtos/owner.response';
import {
  ownerToResponse,
  ownerToResponseWithPets,
} from '../mappers/owner.mapper';
import { UpdateOwnerDto } from '../dtos/update-owner.dto';
import {
  MetaQueryDto,
  SortOrder,
} from '../../../common/utils/pagination/dtos/meta-query.dto';
import {
  PaginatedMeta,
  PaginatedResponse,
} from '../../../common/utils/pagination/paginated.response';
import { buildPaginatedResponse } from '../../../common/utils/pagination/build-paginated-response';

@Injectable()
export class OwnersService {
  constructor(private readonly prisma: PrismaService) {}

  async createOwner(owner: CreateOwnerDto): Promise<OwnerResponse> {
    if (await this.findOwnerByDni(owner.dni))
      throw new AppException(OwnerErrors.DNI_TAKEN);
    if (await this.findOwnerByPhone(owner.phone))
      throw new AppException(OwnerErrors.PHONE_TAKEN);

    const newOwner = await this.prisma.owner.create({
      data: owner,
    });

    return ownerToResponse(newOwner);
  }

  async searchOwners(
    metaQuery?: MetaQueryDto,
  ): Promise<PaginatedResponse<OwnerResponse>> {
    const searchTerm = metaQuery?.searchTerm ?? '';
    const page = metaQuery?.page ?? 1;
    const size = metaQuery?.size ?? 10;
    const sort = metaQuery?.sort ?? SortOrder.ASC;

    const where: Prisma.OwnerWhereInput = {};

    if (searchTerm && searchTerm.trim() !== '') {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { lastname: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { phone: { contains: searchTerm, mode: 'insensitive' } },
        { dni: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    const owners = await this.prisma.owner.findMany({
      where,
      skip: (page - 1) * size,
      take: size,
      orderBy: {
        createdAt: sort,
      },
      include: {
        pets: true,
      },
    });

    const total = await this.prisma.owner.count({ where });

    const meta: PaginatedMeta = {
      total,
      page,
      size,
      sort: sort,
    };

    const ownersWithPets = owners.map((owner) =>
      ownerToResponseWithPets(owner, owner.pets),
    );

    return buildPaginatedResponse(ownersWithPets, meta);
  }

  async updateOwner(request: UpdateOwnerDto): Promise<OwnerResponse> {
    const ownerToUpdate = await this.findOwnerById(request.id);
    if (!ownerToUpdate) throw new AppException(OwnerErrors.DOES_NOT_EXIST);

    if (request.dni) {
      const ownerWithSameDni = await this.findOwnerByDni(request.dni);
      if (ownerWithSameDni && ownerWithSameDni.id !== request.id)
        throw new AppException(OwnerErrors.DNI_TAKEN);
    }

    if (request.phone) {
      const ownerWithSamePhone = await this.findOwnerByPhone(request.phone);
      if (ownerWithSamePhone && ownerWithSamePhone.id !== request.id)
        throw new AppException(OwnerErrors.PHONE_TAKEN);
    }

    const updatedOwner = await this.prisma.owner.update({
      where: { id: request.id },
      data: {
        dni: request.dni || ownerToUpdate.dni,
        phone: request.phone || ownerToUpdate.phone,
        name: request.name || ownerToUpdate.name,
        lastname: request.lastname || ownerToUpdate.lastname,
        email: request.email || ownerToUpdate.email,
        address: request.address || ownerToUpdate.address,
      },
    });

    return ownerToResponse(updatedOwner);
  }

  async deleteOwner(id: string): Promise<void> {
    const ownerToDelete = await this.findOwnerById(id);
    if (!ownerToDelete) throw new AppException(OwnerErrors.DOES_NOT_EXIST);
    await this.prisma.owner.delete({
      where: { id },
    });
  }

  async findOwnerById(id: string): Promise<Owner | null> {
    return await this.prisma.owner.findUnique({
      where: {
        id,
      },
    });
  }

  async findOwnerByDni(dni: string): Promise<Owner | null> {
    return await this.prisma.owner.findUnique({
      where: {
        dni,
      },
    });
  }

  async findOwnerByPhone(phone: string): Promise<Owner | null> {
    return await this.prisma.owner.findUnique({
      where: {
        phone,
      },
    });
  }
}
