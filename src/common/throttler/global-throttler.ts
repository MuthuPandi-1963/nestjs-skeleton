import { ThrottlerModuleOptions } from '@nestjs/throttler';
import {ThrottlerStorageRedisService} from '@nest-lab/throttler-storage-redis'
import { RedisService } from 'src/database/redis.service';

export const THROTTLER_CONFIG  = (RedisService :RedisService): ThrottlerModuleOptions =>( {
  throttlers: [
    {
      ttl: 60,
      limit: 100, // global limit
    },
  ],
  // storage: new ThrottlerStorageRedisService(RedisService.getClient()),
});