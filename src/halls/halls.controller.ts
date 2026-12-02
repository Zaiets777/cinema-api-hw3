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
import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';
import {
  HallResponseDto,
  HallWithSeatsResponseDto,
} from './dto/hall-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Post()
  @ApiOperation({ summary: 'Створити новий зал' })
  @ApiCreatedResponse({
    description: 'Зал успішно створено',
    type: HallResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні дані залу' })
  @ApiConflictResponse({ description: 'Зал із такою назвою вже існує' })
  create(@Body() createHallDto: CreateHallDto) {
    return this.hallsService.create(createHallDto);
  }

  @Get()
  @ApiOperation({ summary: 'Отримати список усіх залів' })
  @ApiOkResponse({ description: 'Список залів', type: [HallResponseDto] })
  findAll() {
    return this.hallsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати зал за ID разом із переліком місць' })
  @ApiParam({ name: 'id', description: 'ObjectId залу (24 hex символи)' })
  @ApiOkResponse({
    description: 'Дані залу з масивом місць',
    type: HallWithSeatsResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Зал не знайдено' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.hallsService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Видалити зал' })
  @ApiParam({ name: 'id', description: 'ObjectId залу (24 hex символи)' })
  @ApiNoContentResponse({ description: 'Зал успішно видалено' })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Зал не знайдено' })
  @ApiConflictResponse({ description: 'Неможливо видалити зал із сеансами' })
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.hallsService.remove(id);
  }
}