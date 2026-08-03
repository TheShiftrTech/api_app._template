import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisConfig } from '@config/redis.config';
import { DefaultProcessor } from './processors/default.processor';
import { DEFAULT_QUEUE } from './queue.constants';
import { QueueService } from './queue.service';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redis = configService.getOrThrow<RedisConfig>('redis');
        return {
          connection: {
            host: redis.host,
            port: redis.port,
            password: redis.password,
            maxRetriesPerRequest: null,
          },
        };
      },
    }),
    BullModule.registerQueue({ name: DEFAULT_QUEUE }),
  ],
  providers: [
    QueueService,
    ...(process.env.NODE_ENV === 'test' ? [] : [DefaultProcessor]),
  ],
  exports: [QueueService, BullModule],
})
export class QueueModule {}
