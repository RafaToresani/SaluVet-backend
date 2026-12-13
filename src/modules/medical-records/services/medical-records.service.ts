import { AppException } from '../../../common/errors/app.exception';
import { UserErrors } from '../../users/errors/users.errors';
import { PetErrors } from '../../pets/errors/pets.errors';
import { AppointmentErrors } from '../../appointments/errors/appointments.errors';
import { MedicalRecordErrors } from '../errors/medical-records.errors';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma/prisma.service';
import {
  CreateMedicalRecordDto,
  CreateVaccineDto,
} from '../dtos/create-medical-record.dto';
import { MedicalRecordResponse } from '../dtos/medical-record.response';
import { AppointmentsService } from '../../appointments/services/appointments.service';
import { UsersService } from '../../users/services/users.service';
import { PetsService } from '../../pets/services/pets.service';
import { UpdateMedicalRecordDto } from '../dtos/update-medical-record.dto';
import {
  Appointment,
  MedicalRecords,
  User,
} from '../../../../generated/prisma';
import { UpdateVaccineDto } from '../dtos/update-vaccine.dto';
import { medicalRecordsToResponse } from '../mappers/medical-record.mapper';

@Injectable()
export class MedicalRecordsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly petsService: PetsService,
    private readonly appointmentsService: AppointmentsService,
  ) {}

  async createMedicalRecord(
    vetId: string,
    createMedicalRecordDto: CreateMedicalRecordDto,
  ): Promise<void> {
    const { appointmentId, diagnosis, treatment, notes, vaccines } =
      createMedicalRecordDto;

    const appointment =
      await this.appointmentsService.getAppointmentById(appointmentId);
    if (!appointment) throw new AppException(AppointmentErrors.NOT_FOUND);

    const pet = await this.petsService.getPetById(appointment.petId);
    if (!pet) throw new AppException(PetErrors.NOT_FOUND);

    const vet = await this.usersService.getUserById(vetId);
    if (!vet) throw new AppException(UserErrors.VET_NOT_FOUND);

    if (appointment.vetId !== vetId)
      throw new AppException(MedicalRecordErrors.CREATE_FORBIDDEN);

    const foundMedicalRecord = await this.prisma.medicalRecords.findFirst({
      where: {
        appointmentId,
      },
    });
    if (foundMedicalRecord)
      throw new AppException(MedicalRecordErrors.ALREADY_EXISTS);

    await this.prisma.$transaction(async (tx) => {
      const newMedicalRecord = await tx.medicalRecords.create({
        data: {
          appointmentId,
          petId: appointment.petId,
          vetId,
          diagnosis: diagnosis || '',
          treatment: treatment || '',
          notes: notes || '',
          date: new Date(),
          vaccines: {
            create: vaccines?.map((vaccine) => ({
              name: vaccine.name,
              description: vaccine.description,
              date: new Date(),
            })),
          },
        },
        include: {
          vaccines: true,
        },
      });

      return newMedicalRecord;
    });
  }

  async updateMedicalRecord(
    vetId: string,
    updateMedicalRecordDto: UpdateMedicalRecordDto,
  ): Promise<void> {
    const { id, diagnosis, treatment, notes } = updateMedicalRecordDto;

    const medicalRecord = await this.findMedicalRecordById(id);
    if (!medicalRecord) throw new AppException(MedicalRecordErrors.NOT_FOUND);

    if (medicalRecord.vetId !== vetId)
      throw new AppException(MedicalRecordErrors.UPDATE_FORBIDDEN);

    const diagnosisToUpdate = diagnosis || medicalRecord.diagnosis;
    const treatmentToUpdate = treatment || medicalRecord.treatment;
    const notesToUpdate = notes || medicalRecord.notes;

    await this.prisma.medicalRecords.update({
      where: { id },
      data: {
        diagnosis: diagnosisToUpdate,
        treatment: treatmentToUpdate,
        notes: notesToUpdate,
      },
    });
  }

  async findMedicalRecordById(id: string): Promise<MedicalRecords | null> {
    const medicalRecord = await this.prisma.medicalRecords.findUnique({
      where: { id },
    });
    return medicalRecord;
  }

  async findMedicalRecordsByPetId(
    petId: string,
  ): Promise<MedicalRecordResponse[]> {
    const pet = await this.petsService.getPetById(petId);
    if (!pet) throw new AppException(PetErrors.NOT_FOUND);

    const medicalRecords = await this.prisma.medicalRecords.findMany({
      where: { petId },
      include: {
        vaccines: true,
        appointment: {
          include: {
            vet: true,
          },
        },
      },
    });
    return medicalRecords.map((medicalRecord) =>
      medicalRecordsToResponse(
        medicalRecord,
        medicalRecord.vaccines,
        medicalRecord.appointment as Appointment & { vet: User },
      ),
    );
  }

  async createVaccine(
    userId: string,
    medicalRecordId: string,
    createVaccineDto: CreateVaccineDto,
  ) {
    const medicalRecord = await this.findMedicalRecordById(medicalRecordId);
    if (!medicalRecord) throw new AppException(MedicalRecordErrors.NOT_FOUND);

    if (medicalRecord.vetId !== userId)
      throw new AppException(MedicalRecordErrors.VACCINE_CREATE_FORBIDDEN);

    const vaccine = await this.prisma.vaccines.create({
      data: {
        name: createVaccineDto.name,
        description: createVaccineDto.description || '',
        date: new Date(),
        medicalRecords: {
          connect: { id: medicalRecordId },
        },
      },
    });

    return vaccine;
  }

  async updateVaccine(userId: string, updateVaccineDto: UpdateVaccineDto) {
    const { id, name, description } = updateVaccineDto;

    const vaccine = await this.prisma.vaccines.findUnique({
      where: { id },
      include: {
        medicalRecords: true,
      },
    });
    if (!vaccine) throw new AppException(MedicalRecordErrors.VACCINE_NOT_FOUND);
    if (vaccine.medicalRecords.vetId !== userId)
      throw new AppException(MedicalRecordErrors.VACCINE_UPDATE_FORBIDDEN);

    const nameToUpdate = name || vaccine.name;
    const descriptionToUpdate = description || vaccine.description;

    await this.prisma.vaccines.update({
      where: { id },
      data: { name: nameToUpdate, description: descriptionToUpdate },
    });
  }

  async deleteVaccine(userId: string, vaccineId: string) {
    const vaccine = await this.prisma.vaccines.findUnique({
      where: { id: vaccineId },
      include: {
        medicalRecords: true,
      },
    });
    if (!vaccine) throw new AppException(MedicalRecordErrors.VACCINE_NOT_FOUND);
    if (vaccine.medicalRecords.vetId !== userId)
      throw new AppException(MedicalRecordErrors.VACCINE_DELETE_FORBIDDEN);

    const deletedVaccine = await this.prisma.vaccines.delete({
      where: { id: vaccineId },
    });
    if (!deletedVaccine)
      throw new AppException(MedicalRecordErrors.VACCINE_NOT_FOUND);
  }
}
