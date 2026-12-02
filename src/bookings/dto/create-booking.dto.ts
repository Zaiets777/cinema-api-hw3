import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';

export class SeatInputDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt({ message: 'row має бути цілим числом' })
  @Min(1, { message: 'row має бути додатним числом' })
  row: number;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt({ message: 'seat має бути цілим числом' })
  @Min(1, { message: 'seat має бути додатним числом' })
  seat: number;
}

export class CreateBookingDto {
  @ApiProperty({
    type: [SeatInputDto],
    description: 'Непорожній масив унікальних місць для бронювання',
  })
  @IsArray({ message: 'seats має бути масивом' })
  @ArrayMinSize(1, { message: 'Потрібно вказати щонайменше одне місце' })
  @ValidateNested({ each: true })
  @Type(() => SeatInputDto)
  seats: SeatInputDto[];
}