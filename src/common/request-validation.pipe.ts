import { ArgumentMetadata, Injectable, ValidationPipe } from '@nestjs/common';
import { logFlow } from './flow.middleware';

@Injectable()
export class RequestValidationPipe extends ValidationPipe {
  constructor() {
    super({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    });
  }

  async transform(value: unknown, metadata: ArgumentMetadata): Promise<unknown> {
    logFlow(`[4 Pipe] validating ${metadata.type}`);
    return super.transform(value, metadata);
  }
}
