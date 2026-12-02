import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Showing, ShowingDocument } from '../showings/schemas/showing.schema';
import { HallDocument } from '../halls/schemas/hall.schema';
import { CreateBookingDto } from './dto/create-booking.dto';
import {
  BookingResponseDto,
  SeatStatusResponseDto,
} from './dto/booking-response.dto';

interface ShowingWithHall {
  _id: Types.ObjectId;
  price: number;
  hall: HallDocument;
}

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
  ) {}

  async create(
    showingId: string,
    createBookingDto: CreateBookingDto,
  ): Promise<BookingResponseDto> {
    // 1. Перевірка унікальності пар (row, seat) у запиті до оновлення
    const seen = new Set<string>();
    for (const item of createBookingDto.seats) {
      const key = `${item.row}:${item.seat}`;
      if (seen.has(key)) {
        throw new BadRequestException(
          `Місце (ряд ${item.row}, місце ${item.seat}) трапляється в запиті двічі`,
        );
      }
      seen.add(key);
    }

    // 2. Перевірка існування сеансу та меж залу (без читання масиву seats)
    const showing = (await this.showingModel
      .findById(showingId)
      .select('price hall')
      .populate('hall')
      .exec()) as unknown as ShowingWithHall | null;

    if (!showing) {
      throw new NotFoundException(`Сеанс з id "${showingId}" не знайдено`);
    }

    const { rows, seatsPerRow } = showing.hall;
    for (const item of createBookingDto.seats) {
      if (
        item.row < 1 ||
        item.row > rows ||
        item.seat < 1 ||
        item.seat > seatsPerRow
      ) {
        throw new BadRequestException(
          `Місце (ряд ${item.row}, місце ${item.seat}) виходить за межі залу (${rows} рядів по ${seatsPerRow} місць)`,
        );
      }
    }

    // 3. Атомарне оновлення документа сеансу
    const bookingId = new Types.ObjectId();
    const createdAt = new Date();
    const totalPrice = showing.price * createBookingDto.seats.length;
    const seatsPayload = createBookingDto.seats.map((s) => ({
      row: s.row,
      seat: s.seat,
    }));

    const filter = {
      _id: new Types.ObjectId(showingId),
      $and: seatsPayload.map((s) => ({
        seats: {
          $elemMatch: { row: s.row, seat: s.seat, bookingId: null },
        },
      })),
    };

    const update = {
      $set: { 'seats.$[target].bookingId': bookingId },
      $push: {
        bookings: {
          _id: bookingId,
          seats: seatsPayload,
          totalPrice,
          createdAt,
        },
      },
    };

    const options = {
      arrayFilters: [
        {
          $or: seatsPayload.map((s) => ({
            'target.row': s.row,
            'target.seat': s.seat,
          })),
        },
      ],
    };

    const result = await this.showingModel
      .updateOne(filter, update, options)
      .exec();

    if (result.matchedCount === 0) {
      throw new ConflictException('Одне або кілька місць уже заброньовані');
    }

    return {
      id: bookingId.toString(),
      showingId,
      seats: seatsPayload,
      totalPrice,
      createdAt,
    };
  }

  async findAll(): Promise<BookingResponseDto[]> {
    const showings = await this.showingModel
      .find({ 'bookings.0': { $exists: true } })
      .select('bookings')
      .exec();

    const allBookings: BookingResponseDto[] = [];
    for (const showing of showings) {
      const showingId = showing._id.toString();
      for (const booking of showing.bookings) {
        allBookings.push(BookingResponseDto.fromSubdocument(showingId, booking));
      }
    }

    allBookings.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    return allBookings;
  }

  async findByShowing(showingId: string): Promise<BookingResponseDto[]> {
    const showing = await this.showingModel
      .findById(showingId)
      .select('bookings')
      .exec();

    if (!showing) {
      throw new NotFoundException(`Сеанс з id "${showingId}" не знайдено`);
    }

    return showing.bookings.map((booking) =>
      BookingResponseDto.fromSubdocument(showing._id.toString(), booking),
    );
  }

  async getSeatsForShowing(
    showingId: string,
  ): Promise<SeatStatusResponseDto[]> {
    const showing = await this.showingModel
      .findById(showingId)
      .select('seats')
      .exec();

    if (!showing) {
      throw new NotFoundException(`Сеанс з id "${showingId}" не знайдено`);
    }

    return showing.seats.map((s) => ({
      row: s.row,
      seat: s.seat,
      isBooked: s.bookingId !== null,
    }));
  }

  async remove(id: string): Promise<void> {
    const bookingId = new Types.ObjectId(id);

    const result = await this.showingModel
      .updateOne(
        { 'bookings._id': bookingId },
        {
          $set: { 'seats.$[target].bookingId': null },
          $pull: { bookings: { _id: bookingId } },
        },
        {
          arrayFilters: [{ 'target.bookingId': bookingId }],
        },
      )
      .exec();

    if (result.matchedCount === 0) {
      throw new NotFoundException(`Бронювання з id "${id}" не знайдено`);
    }
  }
}