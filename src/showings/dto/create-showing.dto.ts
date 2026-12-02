import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({
    example: '665f1a2b3c4d5e6f7a8b9c0d',
    description: 'ObjectId фільму (24 hex символи)',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'filmId має бути коректним ObjectId (24 hex символи)',
  })
  filmId: string;

  @ApiProperty({
    example: '665f1a2b3c4d5e6f7a8b9c0e',
    description: 'ObjectId залу (24 hex символи)',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9a-fA-F]{24}$/, {
    message: 'hallId має бути коректним ObjectId (24 hex символи)',
  })
  hallId: string;

  @ApiProperty({
    example: '2026-12-20T18:00:00.000Z',
    description: 'Дата та час початку сеансу в форматі ISO 8601 (у майбутньому)',
  })
  @IsDateString({}, { message: 'startsAt має бути коректною датою ISO 8601' })
  startsAt: string;

  @ApiProperty({
    example: 15000,
    description: 'Ціна квитка в копійках (ціле додатне число)',
    minimum: 1,
  })
  @IsInt({ message: 'price має бути цілим числом' })
  @Min(1, { message: 'price має бути додатним числом' })
  price: number;
}