import { ApiProperty } from '@nestjs/swagger';
import { HallDocument } from '../schemas/hall.schema';

export class HallSeatDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;
}

export class HallResponseDto {
  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0d', description: 'ObjectId' })
  id: string;

  @ApiProperty({ example: 'Зал 1 (IMAX)' })
  name: string;

  @ApiProperty({ example: 3 })
  rows: number;

  @ApiProperty({ example: 5 })
  seatsPerRow: number;

  static fromDocument(doc: HallDocument): HallResponseDto {
    return {
      id: doc._id.toString(),
      name: doc.name,
      rows: doc.rows,
      seatsPerRow: doc.seatsPerRow,
    };
  }
}

export class HallWithSeatsResponseDto extends HallResponseDto {
  @ApiProperty({ type: [HallSeatDto] })
  seats: HallSeatDto[];

  static fromDocumentWithSeats(doc: HallDocument): HallWithSeatsResponseDto {
    const seats: HallSeatDto[] = [];
    for (let row = 1; row <= doc.rows; row++) {
      for (let seat = 1; seat <= doc.seatsPerRow; seat++) {
        seats.push({ row, seat });
      }
    }

    return {
      ...HallResponseDto.fromDocument(doc),
      seats,
    };
  }
}