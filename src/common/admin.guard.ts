import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { logFlow } from './flow.middleware';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    logFlow('[2 Guard] checking x-role');
    const request = context.switchToHttp().getRequest<Request>();
    if (request.header('x-role') !== 'admin') throw new ForbiddenException('Administrator role required');
    return true;
  }
}
