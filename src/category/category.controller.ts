import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateCategoryDto } from './dto/create-category.dto';
import { CategoryService } from './category.service';

@ApiTags('category')
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // POST /category 🔒 Добавить категорию (только ADMIN)
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'POST /category — добавить категорию (только ADMIN)' })
  @ApiResponse({ status: 201, description: 'Категория создана' })
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  // GET /category 🌐 Категории
  @Get()
  @ApiOperation({ summary: 'GET /category — все категории (открыт для всех)' })
  findAll() {
    return this.categoryService.findAll();
  }
}
