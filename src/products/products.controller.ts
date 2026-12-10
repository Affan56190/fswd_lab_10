import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CreateProductDto, UpdateProductDto } from '../common/dto';
import { AdminGuard } from '../common/admin.guard';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() query: Record<string, string | undefined>) { return this.products.list(query); }

  @Get('categories')
  categories() { return this.products.categories(); }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number) { return { data: await this.products.get(id) }; }

  @Post()
  @UseGuards(AdminGuard)
  async create(@Body() body: CreateProductDto) { return { data: await this.products.create(body) }; }

  @Put(':id')
  @UseGuards(AdminGuard)
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateProductDto) {
    return { data: await this.products.update(id, body) };
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  delete(@Param('id', ParseIntPipe) id: number) { return this.products.delete(id); }
}
