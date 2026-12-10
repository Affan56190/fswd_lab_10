import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ReviewEntity } from './review.entity';
import { CartItemEntity } from './cart-item.entity';
import { OrderItemEntity } from './order-item.entity';

@Entity('products')
export class ProductEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  name!: string;

  @Column({ length: 60 })
  category!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  price!: string;

  @Column({ type: 'integer', default: 0 })
  stock!: number;

  @Column({ default: 'bi-box' })
  icon!: string;

  @Column({ nullable: true })
  badge!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => ReviewEntity, (review) => review.product)
  reviews!: ReviewEntity[];

  @OneToMany(() => CartItemEntity, (item) => item.product)
  cartItems!: CartItemEntity[];

  @OneToMany(() => OrderItemEntity, (item) => item.product)
  orderItems!: OrderItemEntity[];
}
