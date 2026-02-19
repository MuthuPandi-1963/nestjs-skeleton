import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { LoggerService } from 'src/core/logger/logger.service';
import { PrismaPg } from '@prisma/adapter-pg';
import * as pg from 'pg';
import { PrismaClient } from 'src/generated/prisma';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly logger: LoggerService) {const connectionString = process.env.DATABASE_URL;
    const pool = new pg.Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    super({ adapter ,log: [
        { emit: 'event', level: 'query' },
        { emit: 'event', level: 'info' },
        { emit: 'event', level: 'warn' },
        { emit: 'event', level: 'error' },
      ],
      errorFormat: 'pretty',});

  }

  async onModuleInit() {
    try {
      // Setup Prisma logging to use your logger
      this.$on('query' as never, (e: any) => {
        this.logger.debug('Prisma Query', { query: e.query, params: e.params, duration: e.duration });
      });
      
      this.$on('info' as never, (e: any) => {
        this.logger.log('Prisma Info', e);
      });
      
      this.$on('warn' as never, (e: any) => {
        this.logger.warn('Prisma Warning', e);
      });
      
      this.$on('error' as never, (e: any) => {
        this.logger.error('Prisma Error', e);
      });

      await this.$connect();
      this.logger.log('Prisma connected successfully');
    } catch (error) {
      this.logger.error('Prisma connection failed', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('Prisma disconnected successfully');
    } catch (error) {
      this.logger.error('Prisma disconnect failed', error);
    }
  }
}