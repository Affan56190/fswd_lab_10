import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CreateReviewDto } from '../common/dto';
import { ReviewsService } from './reviews.service';

@Controller('products/:productId/reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get()
  list(@Param('productId', ParseIntPipe) productId: number) { return this.reviews.list(productId); }

  @Post()
  async create(@Param('productId', ParseIntPipe) productId: number, @Body() body: CreateReviewDto) {
    return { data: await this.reviews.create(productId, body) };
  }
}
