import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import {
  BookingResponseDto,
  SeatStatusResponseDto,
} from './dto/booking-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('showings/:id/bookings')
  @ApiOperation({ summary: 'Забронювати місця на сеанс' })
  @ApiParam({ name: 'id', description: 'ObjectId сеансу (24 hex символи)' })
  @ApiCreatedResponse({
    description: 'Бронювання успішно створено',
    type: BookingResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'Невалідний ObjectId, порожній масив, дублікат місця або місце поза межами залу',
  })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  @ApiConflictResponse({ description: 'Одне або кілька місць уже заброньовані' })
  create(
    @Param('id', ParseObjectIdPipe) showingId: string,
    @Body() createBookingDto: CreateBookingDto,
  ) {
    return this.bookingsService.create(showingId, createBookingDto);
  }

  @Get('bookings')
  @ApiOperation({ summary: 'Отримати список усіх бронювань сервісу' })
  @ApiOkResponse({
    description: 'Список усіх бронювань',
    type: [BookingResponseDto],
  })
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('showings/:id/bookings')
  @ApiOperation({ summary: 'Отримати бронювання для конкретного сеансу' })
  @ApiParam({ name: 'id', description: 'ObjectId сеансу (24 hex символи)' })
  @ApiOkResponse({
    description: 'Список бронювань сеансу',
    type: [BookingResponseDto],
  })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  findByShowing(@Param('id', ParseObjectIdPipe) showingId: string) {
    return this.bookingsService.findByShowing(showingId);
  }

  @Get('showings/:id/seats')
  @ApiOperation({ summary: 'Отримати карту місць для сеансу' })
  @ApiParam({ name: 'id', description: 'ObjectId сеансу (24 hex символи)' })
  @ApiOkResponse({
    description: 'Карта місць із позначками зайнятості',
    type: [SeatStatusResponseDto],
  })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  getSeats(@Param('id', ParseObjectIdPipe) showingId: string) {
    return this.bookingsService.getSeatsForShowing(showingId);
  }

  @Delete('bookings/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Скасувати бронювання та звільнити місця' })
  @ApiParam({ name: 'id', description: 'ObjectId бронювання (24 hex символи)' })
  @ApiNoContentResponse({ description: 'Бронювання успішно видалено' })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Бронювання не знайдено' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.bookingsService.remove(id);
  }
}