import { Type } from 'class-transformer';
import { IsIn, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @IsString() @MinLength(2) @MaxLength(100)
  name!: string;

  @IsString() @MinLength(2) @MaxLength(60)
  category!: string;

  @IsString() @MinLength(5) @MaxLength(500)
  description!: string;

  @Type(() => Number) @IsNumber() @Min(0)
  price!: number;

  @Type(() => Number) @IsInt() @Min(0)
  stock!: number;

  @IsOptional() @IsString()
  icon?: string;

  @IsOptional() @IsString()
  badge?: string | null;
}

export class UpdateProductDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(100)
  name?: string;

  @IsOptional() @IsString() @MinLength(2) @MaxLength(60)
  category?: string;

  @IsOptional() @IsString() @MinLength(5) @MaxLength(500)
  description?: string;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0)
  price?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  stock?: number;

  @IsOptional() @IsString()
  icon?: string;

  @IsOptional() @IsString()
  badge?: string | null;
}

export class CreateReviewDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(5)
  rating!: number;

  @IsString() @MinLength(3) @MaxLength(500)
  text!: string;

  @IsOptional() @IsString() @MaxLength(80)
  customer?: string;
}

export class AddCartItemDto {
  @Type(() => Number) @IsInt() @Min(1)
  productId!: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  qty?: number;
}

export class UpdateCartItemDto {
  @Type(() => Number) @IsInt() @Min(1)
  qty!: number;
}

export class CheckoutDto {
  @IsString() @MinLength(2) @MaxLength(80)
  name!: string;

  @IsString() @MinLength(7) @MaxLength(30)
  phone!: string;

  @IsString() @MinLength(5) @MaxLength(250)
  address!: string;

  @IsString() @MinLength(2) @MaxLength(80)
  city!: string;

  @IsString() @MinLength(3) @MaxLength(20)
  postal!: string;

  @IsOptional() @IsIn(['standard', 'express'])
  shippingMethod?: 'standard' | 'express';

  @IsOptional() @IsIn(['cod', 'card'])
  paymentMethod?: 'cod' | 'card';

  @IsOptional() @IsString() @MaxLength(40)
  promoCode?: string;
}

export class UpdateOrderStatusDto {
  @IsIn(['pending', 'processing', 'shipped', 'delivered'])
  status!: 'pending' | 'processing' | 'shipped' | 'delivered';
}
