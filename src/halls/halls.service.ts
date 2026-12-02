import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Hall, HallDocument } from './schemas/hall.schema';
import { Showing, ShowingDocument } from '../showings/schemas/showing.schema';
import { CreateHallDto } from './dto/create-hall.dto';
import {
  HallResponseDto,
  HallWithSeatsResponseDto,
} from './dto/hall-response.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name)
    private readonly hallModel: Model<HallDocument>,
    @InjectModel(Showing.name)
    private readonly showingModel: Model<ShowingDocument>,
  ) {}

  async create(createHallDto: CreateHallDto): Promise<HallResponseDto> {
    const exists = await this.hallModel.exists({ name: createHallDto.name });
    if (exists) {
      throw new ConflictException(
        `Зал з назвою "${createHallDto.name}" вже існує`,
      );
    }

    try {
      const hall = await this.hallModel.create(createHallDto);
      return HallResponseDto.fromDocument(hall);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: number }).code === 11000
      ) {
        throw new ConflictException(
          `Зал з назвою "${createHallDto.name}" вже існує`,
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<HallResponseDto[]> {
    const halls = await this.hallModel.find().exec();
    return halls.map((hall) => HallResponseDto.fromDocument(hall));
  }

  async findOne(id: string): Promise<HallWithSeatsResponseDto> {
    const hall = await this.hallModel.findById(id).exec();
    if (!hall) {
      throw new NotFoundException(`Зал з id "${id}" не знайдено`);
    }
    return HallWithSeatsResponseDto.fromDocumentWithSeats(hall);
  }

  async remove(id: string): Promise<void> {
    const hall = await this.hallModel.findById(id).exec();
    if (!hall) {
      throw new NotFoundException(`Зал з id "${id}" не знайдено`);
    }

    const hasShowings = await this.showingModel.exists({
      hall: new Types.ObjectId(id),
    });
    if (hasShowings) {
      throw new ConflictException(
        'Неможливо видалити зал, оскільки в ньому заплановані сеанси',
      );
    }

    await this.hallModel.findByIdAndDelete(id).exec();
  }
}