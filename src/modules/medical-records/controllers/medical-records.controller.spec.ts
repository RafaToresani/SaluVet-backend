import { AppException } from '../../../common/errors/app.exception';
import { PetErrors } from '../../pets/errors/pets.errors';
import { MedicalRecordErrors } from '../errors/medical-records.errors';
import { Test, TestingModule } from '@nestjs/testing';
import { MedicalRecordsController } from './medical-records.controller';
import { MedicalRecordsService } from '../services/medical-records.service';
import { medicalRecordsServiceMock } from '../../../../test/mocks/medical-records/medical-records.service.mock';
import {
  medicalRecordsDtoMock,
  medicalRecordsMock,
} from '../../../../test/mocks/medical-records/medical-records.mock';
import { UpdateMedicalRecordDto } from '../dtos/update-medical-record.dto';
import { UpdateVaccineDto } from '../dtos/update-vaccine.dto';

describe('MedicalRecordsController', () => {
  let controller: MedicalRecordsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MedicalRecordsController],
      providers: [
        {
          provide: MedicalRecordsService,
          useValue: medicalRecordsServiceMock,
        },
      ],
    }).compile();

    controller = module.get<MedicalRecordsController>(MedicalRecordsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createMedicalRecord', () => {
    it('should call service to create a medical record', async () => {
      const userId = '1';
      const dto = medicalRecordsDtoMock;

      medicalRecordsServiceMock.createMedicalRecord.mockResolvedValue(
        undefined,
      );

      const result = await controller.createMedicalRecord(userId, dto);

      expect(
        medicalRecordsServiceMock.createMedicalRecord,
      ).toHaveBeenCalledWith(userId, dto);
      expect(result).toBeUndefined();
    });
  });
  describe('findMedicalRecordsByPetId', () => {
    const petId = 'pet-1';
    const userId = 'user-1';

    it('should return medical records for the pet', async () => {
      const expectedRecords = [medicalRecordsMock];
      medicalRecordsServiceMock.findMedicalRecordsByPetId.mockResolvedValue(
        expectedRecords,
      );

      const result = await controller.findMedicalRecordsByPetId(userId, petId);

      expect(result).toEqual(expectedRecords);
      expect(
        medicalRecordsServiceMock.findMedicalRecordsByPetId,
      ).toHaveBeenCalledWith(petId);
    });

    it('should throw an error if service fails', async () => {
      medicalRecordsServiceMock.findMedicalRecordsByPetId.mockRejectedValue(
        new AppException(PetErrors.NOT_FOUND),
      );

      await expect(
        controller.findMedicalRecordsByPetId(userId, petId),
      ).rejects.toMatchObject(PetErrors.NOT_FOUND);
      expect(
        medicalRecordsServiceMock.findMedicalRecordsByPetId,
      ).toHaveBeenCalledWith(petId);
    });
  });
  describe('updateMedicalRecord', () => {
    const userId = 'vet-1';
    const dto: UpdateMedicalRecordDto = {
      id: 'mr-1',
      diagnosis: 'Nuevo diagnóstico',
      treatment: 'Nuevo tratamiento',
      notes: 'Nuevas notas',
    };

    it('should update a medical record successfully', async () => {
      medicalRecordsServiceMock.updateMedicalRecord.mockResolvedValue(
        undefined,
      );

      const result = await controller.updateMedicalRecord(userId, dto);

      expect(result).toBeUndefined();
      expect(
        medicalRecordsServiceMock.updateMedicalRecord,
      ).toHaveBeenCalledWith(userId, dto);
    });

    it('should throw an error if the update fails', async () => {
      medicalRecordsServiceMock.updateMedicalRecord.mockRejectedValue(
        new AppException(MedicalRecordErrors.UPDATE_FORBIDDEN),
      );

      await expect(
        controller.updateMedicalRecord(userId, dto),
      ).rejects.toMatchObject(MedicalRecordErrors.UPDATE_FORBIDDEN);
      expect(
        medicalRecordsServiceMock.updateMedicalRecord,
      ).toHaveBeenCalledWith(userId, dto);
    });
  });
  describe('updateVaccine', () => {
    const userId = 'vet-1';
    const dto: UpdateVaccineDto = {
      id: 'vaccine-1',
      name: 'Vacuna Actualizada',
      description: 'Descripción actualizada',
    };

    it('should update a vaccine successfully', async () => {
      medicalRecordsServiceMock.updateVaccine.mockResolvedValue(undefined);

      const result = await controller.updateVaccine(userId, dto);

      expect(result).toBeUndefined();
      expect(medicalRecordsServiceMock.updateVaccine).toHaveBeenCalledWith(
        userId,
        dto,
      );
    });

    it('should throw an error if update fails', async () => {
      medicalRecordsServiceMock.updateVaccine.mockRejectedValue(
        new AppException(MedicalRecordErrors.VACCINE_UPDATE_FORBIDDEN),
      );

      await expect(controller.updateVaccine(userId, dto)).rejects.toMatchObject(
        MedicalRecordErrors.VACCINE_UPDATE_FORBIDDEN,
      );
      expect(medicalRecordsServiceMock.updateVaccine).toHaveBeenCalledWith(
        userId,
        dto,
      );
    });
  });
  describe('deleteVaccine', () => {
    const userId = 'vet-1';
    const vaccineId = 'vaccine-1';

    it('should delete a vaccine successfully', async () => {
      medicalRecordsServiceMock.deleteVaccine.mockResolvedValue(undefined);

      const result = await controller.deleteVaccine(userId, vaccineId);

      expect(result).toBeUndefined();
      expect(medicalRecordsServiceMock.deleteVaccine).toHaveBeenCalledWith(
        userId,
        vaccineId,
      );
    });

    it('should throw an error if deletion fails', async () => {
      medicalRecordsServiceMock.deleteVaccine.mockRejectedValue(
        new AppException(MedicalRecordErrors.VACCINE_NOT_FOUND),
      );

      await expect(
        controller.deleteVaccine(userId, vaccineId),
      ).rejects.toMatchObject(MedicalRecordErrors.VACCINE_NOT_FOUND);
      expect(medicalRecordsServiceMock.deleteVaccine).toHaveBeenCalledWith(
        userId,
        vaccineId,
      );
    });
  });
});
