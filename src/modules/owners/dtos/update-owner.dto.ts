import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateOwnerDto } from './create-owner.dto';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateOwnerDto extends PartialType(CreateOwnerDto) {
  @ApiProperty({
    description: 'ID del dueño',
    example: '1234567890',
  })
  @IsNotEmpty()
  @IsString()
  id: string;
}
