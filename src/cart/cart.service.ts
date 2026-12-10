import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AddCartItemDto } from '../common/dto';
import { CartItemEntity } from '../data/entities/cart-item.entity';
import { ProductEntity } from '../data/entities/product.entity';
import { calculateTotals } from '../orders/pricing';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItemEntity) private readonly items: Repository<CartItemEntity>,
    @InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>,
  ) {}

  async get(query: Record<string, string | undefined> = {}) {
    const cart = await this.items.find({ relations: { product: true }, order: { id: 'ASC' } });
    const items = cart.map((entry) => ({
      productId: entry.product.id,
      name: entry.product.name,
      price: Number(entry.product.price),
      stock: entry.product.stock,
      qty: entry.qty,
    }));
    return { ...calculateTotals(items, query.promo, query.shipping), items };
  }

  async add(input: AddCartItemDto) {
    const product = await this.products.findOneBy({ id: input.productId });
    if (!product) throw new NotFoundException('Product not found');
    const qty = input.qty ?? 1;
    if (!Number.isInteger(qty) || qty < 1) throw new BadRequestException('qty must be a positive integer');
    const existing = await this.items.findOne({ where: { product: { id: product.id } }, relations: { product: true } });
    if ((existing?.qty || 0) + qty > product.stock) throw new ConflictException('Requested quantity exceeds available stock');
    if (existing) {
      existing.qty += qty;
      await this.items.save(existing);
    } else {
      await this.items.save(this.items.create({ product, qty }));
    }
    return this.get();
  }

  async setQuantity(productId: number, qty: number) {
    const item = await this.items.findOne({ where: { product: { id: productId } }, relations: { product: true } });
    if (!item) throw new NotFoundException('Cart item not found');
    if (!Number.isInteger(qty) || qty < 1) throw new BadRequestException('qty must be a positive integer');
    if (qty > item.product.stock) throw new ConflictException('Requested quantity exceeds available stock');
    item.qty = qty;
    await this.items.save(item);
    return this.get();
  }

  async remove(productId: number) {
    const item = await this.items.findOne({ where: { product: { id: productId } } });
    if (!item) throw new NotFoundException('Cart item not found');
    await this.items.remove(item);
    return this.get();
  }

  async clear() {
    await this.items.clear();
    return this.get();
  }
}
