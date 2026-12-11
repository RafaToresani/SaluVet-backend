import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateVaccineDto } from './create-medical-record.dto';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateVaccineDto extends PartialType(CreateVaccineDto) {
  @ApiProperty({
    description: 'El ID de la vacuna',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  id: string;
}
