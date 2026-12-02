import { ApiProperty } from '@nestjs/swagger';
import { ShowingBooking } from '../../showings/schemas/showing.schema';

export class BookedSeatResponseDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;
}

export class BookingResponseDto {
  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c10', description: 'ObjectId' })
  id: string;

  @ApiProperty({ example: '665f1a2b3c4d5e6f7a8b9c0f', description: 'ObjectId' })
  showingId: string;

  @ApiProperty({ type: [BookedSeatResponseDto] })
  seats: BookedSeatResponseDto[];

  @ApiProperty({ example: 30000, description: 'Підсумкова ціна в копійках' })
  totalPrice: number;

  @ApiProperty({ example: '2026-12-02T18:00:00.000Z' })
  createdAt: Date;

  static fromSubdocument(
    showingId: string,
    booking: ShowingBooking,
  ): BookingResponseDto {
    return {
      id: booking._id.toString(),
      showingId,
      seats: booking.seats.map((s) => ({
        row: s.row,
        seat: s.seat,
      })),
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
    };
  }
}

export class SeatStatusResponseDto {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;

  @ApiProperty({ example: false })
  isBooked: boolean;
}