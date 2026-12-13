import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
} from 'class-validator';

export class CreateAppointmentDto {
  @ApiProperty({
    description: 'id de la mascota',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  petId: string;

  @ApiProperty({
    description: 'id del veterinario',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  vetId: string;

  @ApiProperty({
    description: 'descripcion de la cita',
    example: 'cita de prueba',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'servicios de la cita',
    example: [{ clinicalServiceId: '123e4567-e89b-12d3-a456-426614174000' }],
  })
  @IsNotEmpty()
  @IsArray()
  services: CreateAppointmentServiceDto[];

  @ApiProperty({
    description: 'tiempo de agregado opcional para la cita',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  extraTime?: number;

  @ApiProperty({
    description: 'razon de agregado opcional para la cita',
    example: 'cita de prueba',
  })
  @IsOptional()
  @IsString()
  extraTimeReason?: string;

  @ApiProperty({
    description: 'precio de agregado opcional para la cita',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  extraPrice?: number;

  @ApiProperty({
    description: 'razon de agregado opcional para la cita',
    example: 'cita de prueba',
  })
  @IsOptional()
  @IsString()
  extraPriceReason?: string;

  @ApiProperty({
    description: 'fecha de la cita',
    example: '2025-01-01',
  })
  @IsNotEmpty()
  @IsDate()
  date: Date;

  @ApiProperty({
    description: 'hora de inicio de la cita en minutos',
    example: 600,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  @Max(1440)
  startTime: number;
}

export class CreateAppointmentServiceDto {
  @ApiProperty({
    description: 'id del servicio',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  clinicalServiceId: string;
}
