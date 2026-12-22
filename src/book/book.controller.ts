import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { BookService } from './book.service';
import { CreateBookDto } from './dto/create-book.dto';

@ApiTags('book')
@Controller('book')
export class BookController {
  constructor(private readonly bookService: BookService) {}

  // POST /book 🔒 Добавить книгу (только ADMIN)
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'POST /book — добавить книгу (только ADMIN)' })
  @ApiResponse({ status: 201, description: 'Книга создана' })
  create(@Body() dto: CreateBookDto) {
    return this.bookService.create(dto);
  }

  // GET /book 🌐 Все книги (?categoryId=, ?search=)
  @Get()
  @ApiOperation({ summary: 'GET /book — все книги (открыт для всех)' })
  findAll(@Query('categoryId') categoryId?: string, @Query('search') search?: string) {
    return this.bookService.findAll(categoryId, search);
  }

  // GET /book/featured 🌐 Топ-книги
  @Get('featured')
  @ApiOperation({ summary: 'GET /book/featured — топ-книги (открыт для всех)' })
  findFeatured() {
    return this.bookService.findFeatured();
  }
}
