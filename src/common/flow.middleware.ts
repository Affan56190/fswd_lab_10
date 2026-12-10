import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

function log(message: string) {
  if (process.env.FLOW_LOG !== 'off') console.log(message);
}

@Injectable()
export class FlowMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    log(`[1 Middleware] ${req.method} ${req.originalUrl}`);
    res.on('finish', () => log(`[8 Response] ${res.statusCode} ${req.method} ${req.originalUrl}`));
    next();
  }
}

export { log as logFlow };
