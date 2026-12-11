import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { MetaQueryDto } from '../../../common/utils/pagination/dtos/meta-query.dto';

export class SearchOwnerDto {
  @ApiPropertyOptional({
    description: 'El término de búsqueda',
  })
  @IsOptional()
  @IsString()
  searchTerm?: string;

  @ApiPropertyOptional({
    description: 'El tamaño de la página',
  })
  @IsOptional()
  @Type(() => MetaQueryDto)
  metaQuery?: MetaQueryDto;
}
