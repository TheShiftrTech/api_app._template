import { Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { DEFAULT_QUEUE } from '../queue.constants';

export interface DefaultJobPayload {
  message: string;
}

@Processor(DEFAULT_QUEUE)
export class DefaultProcessor extends WorkerHost {
  private readonly logger = new Logger(DefaultProcessor.name);

  async process(job: Job<DefaultJobPayload>): Promise<void> {
    this.logger.log(
      `Processing job ${job.id} on ${DEFAULT_QUEUE}: ${job.data.message}`,
    );
  }
}
