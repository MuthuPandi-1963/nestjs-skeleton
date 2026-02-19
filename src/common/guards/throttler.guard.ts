import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async  getTracker(req: Request): Promise<string> {
    // Prefer user ID if authenticated (BEST)
    if ((req as any).user?.id) {
      return  `USER_${(req as any).user.id}`;
    }

    // Fallback to real IP (proxy safe)
    const forwarded = req.headers['x-forwarded-for'] as string;
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }

    return req.ip || "";
  }
}
