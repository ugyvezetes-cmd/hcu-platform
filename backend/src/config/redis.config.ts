import { BullModuleOptions } from '@nestjs/bull';
import Redis, { RedisOptions } from 'ioredis';

export const redisConfig = (): RedisOptions => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0', 10),
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  enableOfflineQueue: true,
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  reconnectOnError: (err: Error) => {
    const targetError = 'READONLY';
    if (err.message.includes(targetError)) {
      return true;
    }
    return false;
  },
});

export const bullConfig = (): BullModuleOptions => ({
  redis: redisConfig(),
  settings: {
    maxStalledCount: 2,
    stalledInterval: 5000,
    lockDuration: 30000,
    lockRenewTime: 15000,
    keyPrefix: 'bull:hcu:',
  },
});

export const getRedisClient = (): Redis => {
  return new Redis(redisConfig());
};
