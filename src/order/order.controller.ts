import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderService } from './order.service';

@ApiTags('order')
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  // POST /order 🌐 Оформить заказ
  @Post()
  @ApiOperation({ summary: 'POST /order — оформить заказ (открыт для всех)' })
  @ApiResponse({ status: 201, description: 'Заказ создан' })
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }

  // GET /order 🔒 Заказы (только ADMIN)
  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth('bearer')
  @ApiOperation({ summary: 'GET /order — список заказов (только ADMIN)' })
  findAll() {
    return this.orderService.findAll();
  }
}
