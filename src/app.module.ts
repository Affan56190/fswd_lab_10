import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './data/store.module';
import { ProductsModule } from './products/products.module';
import { ReviewsModule } from './reviews/reviews.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { FlowMiddleware } from './common/flow.middleware';
import { TimingInterceptor } from './common/timing.interceptor';
import { RequestValidationPipe } from './common/request-validation.pipe';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = config.getOrThrow<string>('DATABASE_URL');
        const local = /localhost|127\.0\.0\.1/.test(url);
        return {
          type: 'postgres' as const,
          url,
          autoLoadEntities: true,
          synchronize: config.get('DB_SYNCHRONIZE', 'true') === 'true',
          ssl: local ? false : { rejectUnauthorized: false },
        };
      },
    }),
    DatabaseModule, ProductsModule, ReviewsModule, CartModule, OrdersModule,
  ],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
    { provide: APP_PIPE, useClass: RequestValidationPipe },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(FlowMiddleware).forRoutes('*');
  }
}
