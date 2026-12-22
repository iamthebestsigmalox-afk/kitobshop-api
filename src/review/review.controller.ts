import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateReviewDto } from './dto/create-review.dto';
import { ReviewService } from './review.service';

@ApiTags('review')
@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  // POST /review 👤 Любой вошедший в систему (user или admin)
  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @ApiOperation({
    summary: 'POST /review — добавить отзыв о книге (только для вошедших)',
    description:
      'Требуется Bearer-токен любого пользователя (USER или ADMIN). Без токена — 401.',
  })
  @ApiResponse({ status: 201, description: 'Отзыв создан (Review с полем book — связь ManyToOne)' })
  @ApiResponse({ status: 400, description: 'Ошибка валидации: text не пустой, rating 1–5, bookId целое' })
  @ApiResponse({ status: 401, description: 'Нет токена авторизации' })
  @ApiResponse({ status: 403, description: 'Неизвестный токен' })
  @ApiResponse({ status: 404, description: 'Книга с указанным bookId не найдена' })
  create(@Body() dto: CreateReviewDto) {
    return this.reviewService.create(dto);
  }

  // GET /review 🌐 Открыт для всех
  @Get()
  @ApiOperation({
    summary: 'GET /review — список отзывов (открыт для всех)',
    description: 'Публичный эндпоинт. Можно фильтровать по книге: ?bookId=1',
  })
  @ApiQuery({ name: 'bookId', required: false, description: 'Фильтр по ID книги', example: 1 })
  @ApiResponse({ status: 200, description: 'Список отзывов с книгой (ManyToOne Review → Book)' })
  findAll(@Query('bookId') bookId?: string) {
    return this.reviewService.findAll(bookId);
  }

  // DELETE /review/:id 🔒 Только ADMIN
  @Delete(':id')
  @HttpCode(200)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer')
  @ApiOperation({
    summary: 'DELETE /review/:id — удалить отзыв (только ADMIN)',
    description:
      'Требуется токен ADMIN. Обычный пользователь (USER) получает 403, запрос без токена — 401.',
  })
  @ApiParam({ name: 'id', description: 'ID отзыва', example: 1 })
  @ApiResponse({ status: 200, description: 'Отзыв удалён (возвращается удалённая запись)' })
  @ApiResponse({ status: 401, description: 'Нет токена авторизации' })
  @ApiResponse({ status: 403, description: 'Недостаточно прав — требуется роль ADMIN' })
  @ApiResponse({ status: 404, description: 'Отзыв не найден' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.reviewService.remove(id);
  }
}
