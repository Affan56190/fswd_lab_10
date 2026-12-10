import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { OrderItemEntity } from './order-item.entity';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

@Entity('orders')
export class OrderEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 80 })
  name!: string;

  @Column({ length: 30 })
  phone!: string;

  @Column({ length: 250 })
  address!: string;

  @Column({ length: 80 })
  city!: string;

  @Column({ length: 20 })
  postal!: string;

  @Column({ name: 'shipping_method', length: 20 })
  shippingMethod!: 'standard' | 'express';

  @Column({ name: 'payment_method', length: 10 })
  paymentMethod!: 'cod' | 'card';

  @Column({ name: 'promo_code', nullable: true })
  promoCode!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  subtotal!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  discount!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  shipping!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  total!: string;

  @Column({ default: 'pending', length: 20 })
  status!: OrderStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @OneToMany(() => OrderItemEntity, (item) => item.order, { cascade: true })
  items!: OrderItemEntity[];
}
