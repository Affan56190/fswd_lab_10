import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Response } from 'express';
import { Observable, tap } from 'rxjs';
import { logFlow } from './flow.middleware';

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const response = context.switchToHttp().getResponse<Response>();
    const start = Date.now();
    logFlow('[3 Interceptor] request started');
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      const duration = `${Date.now() - start}ms`;
      response.setHeader('X-Response-Time', duration);
      logFlow(`[6 Interceptor] response completed in ${duration}`);
    };
    return next.handle().pipe(tap({ next: finish, error: finish }));
  }
}
