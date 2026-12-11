import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MedicalRecordsService } from '../services/medical-records.service';
import {
  CreateMedicalRecordDto,
  CreateVaccineDto,
} from '../dtos/create-medical-record.dto';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserId } from '../../../common/decorators/user-id.decorator';
import { Roles } from '../../../common/decorators/role.decorator';
import { EUserRole } from '../../../../generated/prisma';
import { UpdateMedicalRecordDto } from '../dtos/update-medical-record.dto';
import { UpdateVaccineDto } from '../dtos/update-vaccine.dto';

@Controller('medical-records')
export class MedicalRecordsController {
  constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un historial médico' })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EUserRole.VETERINARIO)
  async createMedicalRecord(
    @UserId() userId: string,
    @Body() medicalRecordForCreationDto: CreateMedicalRecordDto,
  ) {
    return this.medicalRecordsService.createMedicalRecord(
      userId,
      medicalRecordForCreationDto,
    );
  }

  @Get('by-pet')
  @ApiOperation({ summary: 'Obtener los historiales médicos de una mascota' })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EUserRole.VETERINARIO, EUserRole.SUPERADMIN, EUserRole.RECEPCIONISTA)
  async findMedicalRecordsByPetId(
    @UserId() userId: string,
    @Query('petId') petId: string,
  ) {
    return this.medicalRecordsService.findMedicalRecordsByPetId(petId);
  }

  @Patch()
  @ApiOperation({ summary: 'Actualizar un historial médico' })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EUserRole.VETERINARIO)
  async updateMedicalRecord(
    @UserId() userId: string,
    @Body() medicalRecordForUpdateDto: UpdateMedicalRecordDto,
  ) {
    return this.medicalRecordsService.updateMedicalRecord(
      userId,
      medicalRecordForUpdateDto,
    );
  }

  @Post('vaccines')
  @ApiOperation({ summary: 'Crear una vacuna' })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EUserRole.VETERINARIO)
  async createVaccine(
    @UserId() userId: string,
    @Query('medicalRecordId') medicalRecordId: string,
    @Body() vaccineForCreationDto: CreateVaccineDto,
  ) {
    return this.medicalRecordsService.createVaccine(
      userId,
      medicalRecordId,
      vaccineForCreationDto,
    );
  }

  @Patch('vaccines')
  @ApiOperation({ summary: 'Actualizar una vacuna' })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EUserRole.VETERINARIO)
  async updateVaccine(
    @UserId() userId: string,
    @Body() vaccineForUpdateDto: UpdateVaccineDto,
  ) {
    return this.medicalRecordsService.updateVaccine(
      userId,
      vaccineForUpdateDto,
    );
  }

  @Delete('vaccines')
  @ApiOperation({ summary: 'Eliminar una vacuna' })
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(EUserRole.VETERINARIO)
  async deleteVaccine(
    @UserId() userId: string,
    @Query('vaccineId') vaccineId: string,
  ) {
    return this.medicalRecordsService.deleteVaccine(userId, vaccineId);
  }
}
