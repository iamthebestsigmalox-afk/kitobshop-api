import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';

@ApiTags('brand')
@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  // GET /brand — все марки
  @Get()
  @ApiOperation({ summary: 'GET /brand — все марки' })
  findAll() {
    return this.brandService.findAll();
  }

  // GET /brand/:id — одна марка
  @Get(':id')
  @ApiOperation({ summary: 'GET /brand/:id — марка по id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.findOne(id);
  }

  // POST /brand — добавить марку
  @Post()
  @ApiOperation({ summary: 'POST /brand — добавить марку' })
  @ApiResponse({ status: 201, description: 'Марка создана' })
  @ApiResponse({ status: 400, description: 'Ошибка валидации DTO (пустой name/country)' })
  create(@Body() dto: CreateBrandDto) {
    return this.brandService.create(dto);
  }

  // PATCH /brand/:id — редактировать марку (PartialType)
  @Patch(':id')
  @ApiOperation({ summary: 'PATCH /brand/:id — редактировать марку' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBrandDto) {
    return this.brandService.update(id, dto);
  }

  // DELETE /brand/:id — удалить марку
  @Delete(':id')
  @ApiOperation({ summary: 'DELETE /brand/:id — удалить марку' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.remove(id);
  }
}
