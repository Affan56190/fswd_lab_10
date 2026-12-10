import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';

const initialProducts: Partial<ProductEntity>[] = [
  { name: 'KeyPro Mechanical Keyboard', category: 'Accessories', description: 'Compact mechanical keyboard with tactile switches.', price: '12499', stock: 18, icon: 'bi-keyboard', badge: 'Popular' },
  { name: 'ClearSound Studio Headphones', category: 'Audio', description: 'Closed-back headphones for focused listening.', price: '8999', stock: 24, icon: 'bi-headphones', badge: null },
  { name: 'Pulse Wireless Mouse', category: 'Accessories', description: 'Rechargeable mouse with adjustable sensitivity.', price: '4599', stock: 30, icon: 'bi-mouse', badge: 'New' },
  { name: 'Echo Bluetooth Speaker', category: 'Audio', description: 'Portable speaker with balanced stereo sound.', price: '6999', stock: 12, icon: 'bi-speaker', badge: null },
  { name: 'ViewPoint QHD Monitor', category: 'Displays', description: '27-inch display with a height-adjustable stand.', price: '58999', stock: 8, icon: 'bi-display', badge: 'Sale' },
  { name: 'Focus HD Webcam', category: 'Cameras', description: 'Full HD webcam with dual microphones.', price: '7499', stock: 14, icon: 'bi-camera-video', badge: null },
  { name: 'Swift USB-C Charger', category: 'Accessories', description: 'Compact 65W charger with two USB-C ports.', price: '5299', stock: 20, icon: 'bi-lightning-charge', badge: null },
  { name: 'SoundFlow Wireless Earbuds', category: 'Audio', description: 'Wireless earbuds with a pocket charging case.', price: '9999', stock: 16, icon: 'bi-earbuds', badge: 'Popular' },
];

@Injectable()
export class DatabaseSeedService implements OnModuleInit {
  constructor(@InjectRepository(ProductEntity) private readonly products: Repository<ProductEntity>) {}

  async onModuleInit() {
    if (await this.products.count() > 0) return;
    await this.products.save(this.products.create(initialProducts));
  }
}
