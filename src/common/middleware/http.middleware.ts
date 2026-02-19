import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class HttpLoggerMiddleware implements NestMiddleware {
  constructor(private readonly logger: PinoLogger) {}

  private extractRealIP(req: Request): string | null {
    // Load balancer / proxy support
    const forwarded = req.headers['x-forwarded-for'] as string;

    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }

    return (
      req.socket?.remoteAddress ||
      req.ip ||
      null
    );
  }

  use(req: Request, res: Response, next: NextFunction) {
    const start = process.hrtime.bigint();

    // Use pino generated id OR fallback
    const requestId =
      (req.headers['x-request-id'] as string) ||
      (req as any).id ||
      randomUUID();

    // Attach to request for services (DeviceService, Guards, etc.)
    (req as any).requestId = requestId;

    // Ensure response also returns correlation id
    res.setHeader('x-request-id', requestId);

    const ip = this.extractRealIP(req);
    const userAgent = req.headers['user-agent'] || 'unknown';
    const { method, originalUrl } = req;

    res.on('finish', () => {
      const duration =
        Number(process.hrtime.bigint() - start) / 1_000_000;

      this.logger.info({
        type: 'HTTP_REQUEST',
        msg: 'HTTP request received',
        requestId,
        method,
        path: originalUrl,
        statusCode: res.statusCode,
        ip,
        userAgent,
        responseTimeMs: Number(duration.toFixed(2)),
        contentLength: res.getHeader('content-length') || 0,
        timestamp: new Date().toISOString(),
      });
    });

    res.on('error', (error) => {
      this.logger.error({
        type: 'HTTP_ERROR',
        msg:error.message[0],
        requestId,
        method,
        path: originalUrl,
        ip,
        error: error?.message,
        timestamp: new Date().toISOString(),
      });
    });

    next();
  }
}
