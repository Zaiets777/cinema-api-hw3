import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ShowingsService } from './showings.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { GetShowingsQueryDto } from './dto/get-showings-query.dto';
import {
  PaginatedShowingsResponseDto,
  ShowingItemDto,
} from './dto/paginated-showings-response.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showingsService: ShowingsService) {}

  @Post()
  @ApiOperation({ summary: 'Створити новий сеанс' })
  @ApiCreatedResponse({
    description: 'Сеанс успішно створено',
    type: ShowingItemDto,
  })
  @ApiBadRequestResponse({
    description: 'Невалідні дані, дата в минулому, або фільм/зал не знайдено',
  })
  create(@Body() createShowingDto: CreateShowingDto) {
    return this.showingsService.create(createShowingDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Отримати список сеансів із фільтрацією, сортуванням та пагінацією',
  })
  @ApiOkResponse({
    description: 'Сторінка сеансів',
    type: PaginatedShowingsResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідні query-параметри' })
  findAll(@Query() query: GetShowingsQueryDto) {
    return this.showingsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Отримати сеанс за ID' })
  @ApiParam({ name: 'id', description: 'ObjectId сеансу (24 hex символи)' })
  @ApiOkResponse({
    description: 'Дані сеансу',
    type: ShowingItemDto,
  })
  @ApiBadRequestResponse({ description: 'Невалідний формат ObjectId' })
  @ApiNotFoundResponse({ description: 'Сеанс не знайдено' })
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.showingsService.findOne(id);
  }
}