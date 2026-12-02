import { ApiProperty } from '@nestjs/swagger';

export class ShowingItemDto {
  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0f', description: 'ObjectId' })
  id: string;

  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0d', description: 'ObjectId' })
  filmId: string;

  @ApiProperty({ example: 'Інтерстеллар' })
  filmTitle: string;

  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0e', description: 'ObjectId' })
  hallId: string;

  @ApiProperty({ example: 'Зал 1 (IMAX)' })
  hallName: string;

  @ApiProperty({ example: '2026-12-20T18:00:00.000Z' })
  startsAt: Date;

  @ApiProperty({ example: 15000, description: 'Ціна квитка в копійках' })
  price: number;
}

export class PaginatedShowingsResponseDto {
  @ApiProperty({ type: [ShowingItemDto] })
  items: ShowingItemDto[];

  @ApiProperty({ example: 12 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}