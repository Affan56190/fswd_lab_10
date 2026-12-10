import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CheckoutDto, UpdateOrderStatusDto } from '../common/dto';
import { CartItemEntity } from '../data/entities/cart-item.entity';
import { OrderEntity, OrderStatus } from '../data/entities/order.entity';
import { OrderItemEntity } from '../data/entities/order-item.entity';
import { ProductEntity } from '../data/entities/product.entity';
import { calculateTotals } from './pricing';

const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

@Injectable()
export class OrdersService {
  constructor(private readonly dataSource: DataSource) {}

  async checkout(input: CheckoutDto) {
    const name = input.name.trim();
    return this.dataSource.transaction(async (manager) => {
      const cartRepo = manager.getRepository(CartItemEntity);
      const productRepo = manager.getRepository(ProductEntity);
      const orderRepo = manager.getRepository(OrderEntity);
      const itemRepo = manager.getRepository(OrderItemEntity);
      const cart = await cartRepo.find({ relations: { product: true }, order: { id: 'ASC' } });
      if (!cart.length) throw new ConflictException('Cart is empty');

      const snapshots: Array<{ product: ProductEntity; name: string; unitPrice: string; qty: number }> = [];
      for (const entry of cart) {
        const product = await productRepo.findOne({
          where: { id: entry.product.id },
          lock: { mode: 'pessimistic_write' },
        });
        if (!product || entry.qty > product.stock) throw new ConflictException('Cart contains an item with insufficient stock');
        snapshots.push({ product, name: product.name, unitPrice: product.price, qty: entry.qty });
        product.stock -= entry.qty;
        await productRepo.save(product);
      }

      const totals = calculateTotals(
        snapshots.map((row) => ({ price: Number(row.unitPrice), qty: row.qty })),
        input.promoCode,
        input.shippingMethod,
      );
      const order = await orderRepo.save(orderRepo.create({
        name,
        phone: input.phone.trim(),
        address: input.address.trim(),
        city: input.city.trim(),
        postal: input.postal.trim(),
        shippingMethod: input.shippingMethod || 'standard',
        paymentMethod: input.paymentMethod || 'cod',
        promoCode: input.promoCode || null,
        subtotal: String(totals.subtotal),
        discount: String(totals.discount),
        shipping: String(totals.shipping),
        total: String(totals.total),
        status: 'pending',
      }));
      const orderItems = snapshots.map((row) => itemRepo.create({
        order,
        product: row.product,
        name: row.name,
        unitPrice: row.unitPrice,
        qty: row.qty,
      }));
      await itemRepo.save(orderItems);
      await cartRepo.remove(cart);
      return {
        ...order,
        ...totals,
        items: orderItems.map((item) => ({
          productId: item.product?.id ?? null,
          name: item.name,
          unitPrice: Number(item.unitPrice),
          qty: item.qty,
        })),
      };
    });
  }

  async list() {
    return { data: await this.dataSource.getRepository(OrderEntity).find({ relations: { items: true }, order: { id: 'DESC' } }) };
  }

  async get(id: number) {
    const order = await this.dataSource.getRepository(OrderEntity).findOne({ where: { id }, relations: { items: true } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async cancel(id: number) {
    return this.dataSource.transaction(async (manager) => {
      const orders = manager.getRepository(OrderEntity);
      const products = manager.getRepository(ProductEntity);
      const order = await orders.findOne({ where: { id }, relations: { items: { product: true } } });
      if (!order) throw new NotFoundException('Order not found');
      if (order.status !== 'pending') throw new ConflictException('Only pending orders can be cancelled');
      for (const item of order.items) {
        if (item.product) {
          item.product.stock += item.qty;
          await products.save(item.product);
        }
      }
      order.status = 'cancelled';
      return orders.save(order);
    });
  }

  async updateStatus(id: number, input: UpdateOrderStatusDto) {
    if (!['pending', 'processing', 'shipped', 'delivered'].includes(input.status)) {
      throw new BadRequestException('Unsupported order status');
    }
    const repository = this.dataSource.getRepository(OrderEntity);
    const order = await repository.findOne({ where: { id }, relations: { items: true } });
    if (!order) throw new NotFoundException('Order not found');
    if (input.status !== order.status && !transitions[order.status].includes(input.status)) {
      throw new ConflictException('Invalid order status transition');
    }
    order.status = input.status;
    return repository.save(order);
  }
}
