import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../common/admin.guard';
import { CheckoutDto, UpdateOrderStatusDto } from '../common/dto';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list() { return this.orders.list(); }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number) { return { data: await this.orders.get(id) }; }

  @Post()
  async checkout(@Body() body: CheckoutDto) { return { data: await this.orders.checkout(body) }; }

  @Post(':id/cancel')
  async cancel(@Param('id', ParseIntPipe) id: number) { return { data: await this.orders.cancel(id) }; }

  @Put(':id/status')
  @UseGuards(AdminGuard)
  async updateStatus(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateOrderStatusDto) {
    return { data: await this.orders.updateStatus(id, body) };
  }
}
