import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { DEFAULT_QUEUE } from './queue.constants';
import { DefaultJobPayload } from './processors/default.processor';

@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue(DEFAULT_QUEUE) private readonly defaultQueue: Queue,
  ) {}

  async enqueueDefault(
    payload: DefaultJobPayload,
  ): Promise<string | undefined> {
    const job = await this.defaultQueue.add('default-job', payload, {
      removeOnComplete: 100,
      removeOnFail: 50,
    });
    this.logger.log(`Enqueued default job ${job.id}`);
    return job.id;
  }

  async onModuleDestroy(): Promise<void> {
    await this.defaultQueue.close();
  }
}
