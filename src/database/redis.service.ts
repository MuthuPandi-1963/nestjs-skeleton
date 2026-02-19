import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis'
import { ENV } from 'src/config/env.Config';
import { LoggerService } from 'src/core/logger/logger.service';
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly logger: LoggerService){}
  private client: Redis;

  onModuleInit() {
    const redisConfig = {
    host: ENV.REDIS_HOST,
    port: ENV.REDIS_PORT,
    password: ENV.REDIS_PASSWORD,
}
console.log(redisConfig);

    this.client = new Redis(redisConfig);
    this.logger.log("Redis Connected Successfully")
    this.client.on('error', (err) => console.error('Redis error', err));
  }

  getClient(): Redis {
    return this.client;
  }
  async set(key: string, value: any, ttlSeconds?: number) {
    if (ttlSeconds) {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } else {
      await this.client.set(key, JSON.stringify(value));
    }
  }

  async get(key: string) {
    const data = await this.client.get(key);
    return data ? JSON.parse(data) : null;
  }

  async del(key: string) {
    await this.client.del(key);
  }

  async incr(key: string, ttlSeconds?: number) {
    const count = await this.client.incr(key);
    if (count === 1 && ttlSeconds) {
      await this.client.expire(key, ttlSeconds);
    }
    return count;
  }

  async onModuleDestroy() {
    try { await this.client.quit(); } catch {}
  }
}
