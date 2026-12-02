import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Showing, ShowingDocument } from './schemas/showing.schema';
import { Film, FilmDocument } from '../films/schemas/film.schema';
import { Hall, HallDocument } from '../halls/schemas/hall.schema';
import { CreateShowingDto } from './dto/create-showing.dto';
import { GetShowingsQueryDto } from './dto/get-showings-query.dto';
import {
  PaginatedShowingsResponseDto,
  ShowingItemDto,
} from './dto/paginated-showings-response.dto';

interface PopulatedShowing {
  _id: Types.ObjectId;
  film: FilmDocument;
  hall: HallDocument;
  startsAt: Date;
  price: number;
}

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
    @InjectModel(Film.name)
    private readonly filmModel: Model<FilmDocument>,
    @InjectModel(Hall.name)
    private readonly hallModel: Model<HallDocument>,
  ) {}

  async create(createShowingDto: CreateShowingDto): Promise<ShowingItemDto> {
    const startsAtDate = new Date(createShowingDto.startsAt);
    if (Number.isNaN(startsAtDate.getTime()) || startsAtDate <= new Date()) {
      throw new BadRequestException(
        'Дата початку сеансу startsAt має бути в майбутньому',
      );
    }

    const film = await this.filmModel.findById(createShowingDto.filmId).exec();
    if (!film) {
      throw new BadRequestException(
        `Фільм з id "${createShowingDto.filmId}" не знайдено`,
      );
    }

    const hall = await this.hallModel.findById(createShowingDto.hallId).exec();
    if (!hall) {
      throw new BadRequestException(
        `Зал з id "${createShowingDto.hallId}" не знайдено`,
      );
    }

    const seats: { row: number; seat: number; bookingId: null }[] = [];
    for (let row = 1; row <= hall.rows; row++) {
      for (let seat = 1; seat <= hall.seatsPerRow; seat++) {
        seats.push({ row, seat, bookingId: null });
      }
    }

    const showing = await this.showingModel.create({
      film: new Types.ObjectId(createShowingDto.filmId),
      hall: new Types.ObjectId(createShowingDto.hallId),
      startsAt: startsAtDate,
      price: createShowingDto.price,
      seats,
      bookings: [],
    });

    return {
      id: showing._id.toString(),
      filmId: film._id.toString(),
      filmTitle: film.title,
      hallId: hall._id.toString(),
      hallName: hall.name,
      startsAt: showing.startsAt,
      price: showing.price,
    };
  }

  async findAll(
    query: GetShowingsQueryDto,
  ): Promise<PaginatedShowingsResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const sortDirection = query.sort === 'desc' ? -1 : 1;

    const filter: Record<string, unknown> = {};

    if (query.filmId) {
      filter.film = new Types.ObjectId(query.filmId);
    }

    if (query.date) {
      const startOfDay = new Date(`${query.date}T00:00:00.000Z`);
      const nextDay = new Date(startOfDay);
      nextDay.setUTCDate(nextDay.getUTCDate() + 1);

      filter.startsAt = {
        $gte: startOfDay,
        $lt: nextDay,
      };
    }

    const [docs, total] = await Promise.all([
      this.showingModel
        .find(filter)
        .select('-seats -bookings')
        .sort({ startsAt: sortDirection, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('film')
        .populate('hall')
        .exec() as unknown as Promise<PopulatedShowing[]>,
      this.showingModel.countDocuments(filter).exec(),
    ]);

    const items: ShowingItemDto[] = docs.map((doc) => ({
      id: doc._id.toString(),
      filmId: doc.film._id.toString(),
      filmTitle: doc.film.title,
      hallId: doc.hall._id.toString(),
      hallName: doc.hall.name,
      startsAt: doc.startsAt,
      price: doc.price,
    }));

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<ShowingItemDto> {
    const doc = (await this.showingModel
      .findById(id)
      .select('-seats -bookings')
      .populate('film')
      .populate('hall')
      .exec()) as unknown as PopulatedShowing | null;

    if (!doc) {
      throw new NotFoundException(`Сеанс з id "${id}" не знайдено`);
    }

    return {
      id: doc._id.toString(),
      filmId: doc.film._id.toString(),
      filmTitle: doc.film.title,
      hallId: doc.hall._id.toString(),
      hallName: doc.hall.name,
      startsAt: doc.startsAt,
      price: doc.price,
    };
  }
}