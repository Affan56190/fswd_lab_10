import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import { AddCartItemDto, UpdateCartItemDto } from '../common/dto';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@Query() query: Record<string, string | undefined>) { return this.cart.get(query).then((data) => ({ data })); }

  @Post()
  async add(@Body() body: AddCartItemDto) { return { data: await this.cart.add(body) }; }

  @Put(':productId')
  set(@Param('productId', ParseIntPipe) productId: number, @Body() body: UpdateCartItemDto) {
    return this.cart.setQuantity(productId, Number(body.qty)).then((data) => ({ data }));
  }

  @Delete(':productId')
  remove(@Param('productId', ParseIntPipe) productId: number) { return this.cart.remove(productId).then((data) => ({ data })); }

  @Delete()
  clear() { return this.cart.clear().then((data) => ({ data })); }
}
