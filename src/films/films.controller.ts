import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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
import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { FilmResponseDto } from './dto/film-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Post()
  @ApiOperation({ summary: 'Створити новий фільм' })
  @ApiCreatedResponse({
    description: 'Фільм успішно створено',
    type: FilmResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні дані фільму' })
  create(@Body() createFilmDto: CreateFilmDto) {
    return this.filmsService.create(createFilmDto);
  }

  @Get()
  @ApiOperation({ summary: 'Отримати список усіх фільмів' })
  @ApiOkResponse({ description: 'Список фільмів', type: [FilmResponseDto] })
  findAll() {
    return this.filmsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати фільм за ID' })
  @ApiParam({ name: 'id', description: 'ObjectId фільму (24 hex символи)' })
  @ApiOkResponse({ description: 'Дані фільму', type: FilmResponseDto })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Оновити дані фільму' })
  @ApiParam({ name: 'id', description: 'ObjectId фільму (24 hex символи)' })
  @ApiOkResponse({
    description: 'Фільм успішно оновлено',
    type: FilmResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні дані або формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() updateFilmDto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, updateFilmDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити фільм' })
  @ApiParam({ name: 'id', description: 'ObjectId фільму (24 hex символи)' })
  @ApiNoContentResponse({ description: 'Фільм успішно видалено' })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Фільм не знайдено' })
  @ApiConflictResponse({ description: 'Неможливо видалити фільм із сеансами' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.filmsService.remove(id);
  }
}