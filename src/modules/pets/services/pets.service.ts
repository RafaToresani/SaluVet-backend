import { AppException } from '../../../common/errors/app.exception';
import { OwnerErrors } from '../../owners/errors/owners.errors';
import { PetErrors } from '../errors/pets.errors';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma/prisma.service';
import { CreatePetDto } from '../dtos/create-pet.dto';
import {
  EPetGender,
  EPetSpecies,
  Pet,
  Prisma,
} from '../../../../generated/prisma';
import { petToPetResponse } from '../mappers/pet.mapper';
import { PetResponse } from '../dtos/pet.response';
import { UpdatePetDto } from '../dtos/update-pet.dto';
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
export class PetsService {
  constructor(private readonly prisma: PrismaService) {}

  async createPet(createPetDto: CreatePetDto): Promise<PetResponse> {
    await this.validateOwnerExists(createPetDto.ownerId);
    if (await this.getPetOwnerByName(createPetDto.name, createPetDto.ownerId)) {
      throw new AppException(PetErrors.NAME_TAKEN);
    }
    if (createPetDto.birthdate && createPetDto.birthdate > new Date()) {
      throw new AppException(PetErrors.BIRTHDATE_IN_FUTURE);
    }
    const pet = await this.prisma.pet.create({
      data: createPetDto,
      include: {
        owner: true,
      },
    });
    return petToPetResponse(pet);
  }

  async searchPets(
    metaQuery?: MetaQueryDto,
  ): Promise<PaginatedResponse<PetResponse>> {
    const searchTerm = metaQuery?.searchTerm ?? '';
    const page = metaQuery?.page ?? 1;
    const size = metaQuery?.size ?? 10;
    const sort = metaQuery?.sort ?? SortOrder.ASC;

    const where: Prisma.PetWhereInput = {};

    if (searchTerm && searchTerm.trim() !== '') {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { breed: { contains: searchTerm, mode: 'insensitive' } },
        { gender: { equals: searchTerm.toUpperCase() as EPetGender } },
        { species: { equals: searchTerm.toUpperCase() as EPetSpecies } },
      ];
    }

    const pets = await this.prisma.pet.findMany({
      where,
      skip: (page - 1) * size,
      take: size,
      orderBy: {
        createdAt: sort,
      },
    });

    const total = await this.prisma.pet.count({ where });

    const meta: PaginatedMeta = {
      total,
      page,
      size,
      sort,
    };

    const petsResponse = pets.map(petToPetResponse);

    return buildPaginatedResponse(petsResponse, meta);
  }

  async getPetById(id: string): Promise<Pet | null> {
    return await this.prisma.pet.findUnique({
      where: { id },
    });
  }

  async updatePet(updatePetDto: UpdatePetDto): Promise<PetResponse> {
    const { id, ...rest } = updatePetDto;

    const foundPet = await this.getPetById(id);
    if (!foundPet) {
      throw new AppException(PetErrors.DOES_NOT_EXIST);
    }

    if (updatePetDto.birthdate && updatePetDto.birthdate > new Date()) {
      throw new AppException(PetErrors.BIRTHDATE_IN_FUTURE);
    }

    const data = Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value !== undefined),
    ) as Partial<UpdatePetDto>;
    const updatedPet = await this.prisma.pet.update({
      where: { id },
      data,
    });

    return petToPetResponse(updatedPet);
  }

  async getPetOwnerByName(name: string, id: string): Promise<Pet | null> {
    return await this.prisma.pet.findFirst({
      where: {
        name,
        ownerId: id,
      },
    });
  }

  async deletePet(id: string): Promise<void> {
    const petToDelete = await this.getPetById(id);
    if (!petToDelete) throw new AppException(PetErrors.DOES_NOT_EXIST);
    await this.prisma.pet.delete({
      where: { id },
    });
  }

  async validateOwnerExists(id: string): Promise<void> {
    const owner = await this.prisma.owner.findUnique({
      where: {
        id,
      },
    });
    if (!owner) {
      throw new AppException(OwnerErrors.DOES_NOT_EXIST);
    }
  }
}
