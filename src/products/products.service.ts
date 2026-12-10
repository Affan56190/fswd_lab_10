import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto, UpdateProductDto } from '../common/dto';
import { ProductEntity } from '../data/entities/product.entity';
import { ReviewEntity } from '../data/entities/review.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
    @InjectRepository(ReviewEntity) private readonly reviews: Repository<ReviewEntity>,
  ) {}

  async list(query: Record<string, string | undefined>) {
    const builder = this.products.createQueryBuilder('product');
    if (query.q) builder.andWhere('(LOWER(product.name) LIKE LOWER(:q) OR LOWER(product.description) LIKE LOWER(:q))', { q: `%${query.q.trim()}%` });
    if (query.category) builder.andWhere('LOWER(product.category) = LOWER(:category)', { category: query.category.trim() });
    if (query.minPrice !== undefined) builder.andWhere('product.price >= :minPrice', { minPrice: this.number(query.minPrice, 'minPrice') });
    if (query.maxPrice !== undefined) builder.andWhere('product.price <= :maxPrice', { maxPrice: this.number(query.maxPrice, 'maxPrice') });
    if (query.inStock === 'true') builder.andWhere('product.stock > 0');

    const sorters: Record<string, [string, 'ASC' | 'DESC']> = {
      'price-asc': ['product.price', 'ASC'],
      'price-desc': ['product.price', 'DESC'],
      'name-asc': ['product.name', 'ASC'],
      newest: ['product.id', 'DESC'],
    };
    const [sortColumn, sortDirection] = sorters[query.sort || ''] || ['product.id', 'ASC'];
    const page = query.page === undefined ? 1 : this.integer(query.page, 'page', 1);
    const limit = query.limit === undefined ? 20 : this.integer(query.limit, 'limit', 1, 100);
    const [rows, count] = await builder.orderBy(sortColumn, sortDirection).skip((page - 1) * limit).take(limit).getManyAndCount();
    return { data: await Promise.all(rows.map((product) => this.withRating(product))), count, page, limit };
  }

  async categories() {
    const rows = await this.products.createQueryBuilder('product').select('DISTINCT product.category', 'category')
      .orderBy('category', 'ASC').getRawMany<{ category: string }>();
    return { data: rows.map((row) => row.category) };
  }

  async get(id: number) {
    const product = await this.products.findOneBy({ id });
    if (!product) throw new NotFoundException('Product not found');
    return this.withRating(product);
  }

  async create(input: CreateProductDto) {
    this.validate(input);
    const product = this.products.create({
      name: input.name.trim(),
      category: input.category.trim(),
      description: input.description.trim(),
      price: String(input.price),
      stock: input.stock,
      icon: input.icon || 'bi-box',
      badge: input.badge || null,
    });
    return this.withRating(await this.products.save(product));
  }

  async update(id: number, patch: UpdateProductDto) {
    const product = await this.products.findOneBy({ id });
    if (!product) throw new NotFoundException('Product not found');
    const candidate = {
      name: patch.name ?? product.name,
      category: patch.category ?? product.category,
      description: patch.description ?? product.description,
      price: patch.price ?? Number(product.price),
      stock: patch.stock ?? product.stock,
      icon: patch.icon ?? product.icon,
      badge: patch.badge === undefined ? product.badge : patch.badge,
    };
    this.validate(candidate);
    Object.assign(product, candidate, { price: String(candidate.price) });
    return this.withRating(await this.products.save(product));
  }

  async delete(id: number) {
    const result = await this.products.delete(id);
    if (!result.affected) throw new NotFoundException('Product not found');
    return { message: 'Product deleted' };
  }

  private validate(product: { name?: string; category?: string; description?: string; price?: number | string; stock?: number }) {
    const errors: string[] = [];
    for (const key of ['name', 'category', 'description'] as const) {
      if (typeof product[key] !== 'string' || !product[key]!.trim()) errors.push(`${key} is required`);
    }
    if (!Number.isFinite(Number(product.price)) || Number(product.price) < 0) errors.push('price must be non-negative');
    if (!Number.isInteger(Number(product.stock)) || Number(product.stock) < 0) errors.push('stock must be a non-negative integer');
    if (errors.length) throw new BadRequestException(errors);
  }

  private async withRating(product: ProductEntity) {
    const aggregate = await this.reviews.createQueryBuilder('review')
      .select('AVG(review.rating)', 'average')
      .addSelect('COUNT(review.id)', 'count')
      .where('review.product = :productId', { productId: product.id })
      .getRawOne<{ average: string | null; count: string }>();
    const average = Number(aggregate?.average || 0);
    return { ...product, price: Number(product.price), averageRating: Number(average.toFixed(2)), reviewCount: Number(aggregate?.count || 0) };
  }

  private number(value: string, field: string) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) throw new BadRequestException(`${field} must be a non-negative number`);
    return parsed;
  }

  private integer(value: string, field: string, min: number, max = Number.MAX_SAFE_INTEGER) {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < min || parsed > max) throw new BadRequestException(`${field} is outside the allowed range`);
    return parsed;
  }
}
