import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateReviewDto } from '../common/dto';
import { ProductEntity } from '../data/entities/product.entity';
import { ReviewEntity } from '../data/entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
    @InjectRepository(ReviewEntity) private readonly reviews: Repository<ReviewEntity>,
  ) {}

  async list(productId: number) {
    const product = await this.products.findOneBy({ id: productId });
    if (!product) throw new NotFoundException('Product not found');
    return { data: await this.reviews.find({ where: { product: { id: productId } }, order: { id: 'DESC' } }) };
  }

  async create(productId: number, input: CreateReviewDto) {
    const product = await this.products.findOneBy({ id: productId });
    if (!product) throw new NotFoundException('Product not found');
    if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5 || input.text.trim().length < 3) {
      throw new BadRequestException('rating must be 1-5 and text must contain at least 3 characters');
    }
    return this.reviews.save(this.reviews.create({
      product,
      customer: input.customer?.trim() || 'Guest',
      rating: input.rating,
      text: input.text.trim(),
    }));
  }
}
