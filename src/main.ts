import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

export async function createApplication() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api');
  return app;
}

async function bootstrap() {
  const app = await createApplication();
  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  console.log(`TechNest Lab 8 API listening at http://localhost:${port}/api`);
}

if (require.main === module) bootstrap();
