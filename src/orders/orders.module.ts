import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartItemEntity } from '../data/entities/cart-item.entity';
import { OrderEntity } from '../data/entities/order.entity';
import { OrderItemEntity } from '../data/entities/order-item.entity';
import { ProductEntity } from '../data/entities/product.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [TypeOrmModule.forFeature([CartItemEntity, OrderEntity, OrderItemEntity, ProductEntity])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
