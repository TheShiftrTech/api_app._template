import { Queue } from 'bullmq';
import { QueueService } from './queue.service';

describe('QueueService (unit)', () => {
  let service: QueueService;
  let queue: { add: jest.Mock; close: jest.Mock };

  beforeEach(() => {
    queue = {
      add: jest.fn().mockResolvedValue({ id: 'job-1' }),
      close: jest.fn().mockResolvedValue(undefined),
    };
    service = new QueueService(queue as unknown as Queue);
  });

  it('enqueueDefault() should add a job', async () => {
    await expect(service.enqueueDefault({ message: 'hello' })).resolves.toBe(
      'job-1',
    );
    expect(queue.add).toHaveBeenCalledWith(
      'default-job',
      { message: 'hello' },
      expect.any(Object),
    );
  });

  it('onModuleDestroy() should close the queue', async () => {
    await service.onModuleDestroy();
    expect(queue.close).toHaveBeenCalled();
  });
});
