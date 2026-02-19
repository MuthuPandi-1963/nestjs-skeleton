import { Inject, Module } from '@nestjs/common';
import { MetricsModule } from './metrics/metrics.module';
import { HealthModule } from './health/health.module';
import { ConfigModule } from '@nestjs/config';
import { CoreModule } from './core/core.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { THROTTLER_CONFIG } from './common/throttler/global-throttler';
import { APP_GUARD } from '@nestjs/core';
import { CustomThrottlerGuard } from './common/guards/throttler.guard';
import { RedisService } from './database/redis.service';
import { EnvSetup } from './config/env.Config';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      inject : [RedisService],
      useFactory : (redis)=>THROTTLER_CONFIG(redis)
    }
    ),
    ConfigModule.forRoot(EnvSetup), 
    MetricsModule, 
    HealthModule, 
    CoreModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard, // GLOBAL RATE LIMITER
    },
  ],

})
export class AppModule { }
