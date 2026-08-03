import { getQueueToken } from '@nestjs/bullmq';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '@app/app.module';
import { DEFAULT_QUEUE } from '@modules/queue/queue.constants';
import { REDIS_CLIENT } from '@modules/redis/redis.constants';
import {
  createInMemoryRedisClient,
  InMemoryRedisClient,
  mockDataSource,
  mockQueue,
} from './infrastructure.mocks';

export interface TestAppContext {
  app: INestApplication;
  module: TestingModule;
  redis: InMemoryRedisClient;
}

function applyGlobalPipes(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
}

export async function createE2eApp(): Promise<TestAppContext> {
  const redis = createInMemoryRedisClient();

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(REDIS_CLIENT)
    .useValue(redis)
    .overrideProvider(DataSource)
    .useValue(mockDataSource)
    .overrideProvider(getQueueToken(DEFAULT_QUEUE))
    .useValue(mockQueue)
    .compile();

  const app = moduleFixture.createNestApplication();
  app.setGlobalPrefix('api');
  applyGlobalPipes(app);
  await app.init();

  return {
    app,
    module: moduleFixture,
    redis,
  };
}
