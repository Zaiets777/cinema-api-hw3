import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class GetShowingsQueryDto {
  @ApiPropertyOptional({
    description: 'Фільтр за ObjectId фільму (24 hex символи)',
    example: '665f1a2b3c4d5e6f7a8b9c0d',
  })
  @IsOptional()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'filmId має бути коректним ObjectId (24 hex символи)',
  })
  filmId?: string;

  @ApiPropertyOptional({
    description: 'Фільтр за датою початку сеансу (YYYY-MM-DD)',
    example: '2026-12-20',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'date має бути у форматі YYYY-MM-DD',
  })
  @IsDateString({}, { message: 'date має бути коректною датою YYYY-MM-DD' })
  date?: string;

  @ApiPropertyOptional({
    description: 'Номер сторінки (від 1)',
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Кількість записів на сторінці (від 1 до 100)',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Порядок сортування за часом початку',
    enum: ['asc', 'desc'],
    default: 'asc',
  })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sort?: 'asc' | 'desc' = 'asc';
}