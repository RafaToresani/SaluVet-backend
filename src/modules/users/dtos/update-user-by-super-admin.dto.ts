import { IsEnum, IsOptional } from 'class-validator';
import { UpdateUserDto } from './update-user.dto';
import { EUserRole } from '../../../../generated/prisma';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserBySuperAdminDto extends UpdateUserDto {
  @IsEnum(EUserRole)
  @IsOptional()
  @ApiProperty({
    example: EUserRole.SUPERADMIN,
    description: 'The role of the user',
  })
  role?: EUserRole;
}
