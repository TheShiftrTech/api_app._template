import { HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { HealthController } from './health.controller';
import { RedisHealthIndicator } from './redis-health.indicator';

describe('HealthController (unit)', () => {
  let controller: HealthController;
  let healthCheckService: { check: jest.Mock };
  let db: { pingCheck: jest.Mock };
  let redis: { isHealthy: jest.Mock };

  beforeEach(() => {
    healthCheckService = {
      check: jest.fn().mockResolvedValue({
        status: 'ok',
        info: {
          database: { status: 'up' },
          redis: { status: 'up' },
        },
        error: {},
        details: {
          database: { status: 'up' },
          redis: { status: 'up' },
        },
      }),
    };
    db = { pingCheck: jest.fn() };
    redis = { isHealthy: jest.fn() };

    controller = new HealthController(
      healthCheckService as unknown as HealthCheckService,
      db as unknown as TypeOrmHealthIndicator,
      redis as unknown as RedisHealthIndicator,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('check() should delegate to Terminus health checks', async () => {
    const result = await controller.check();

    expect(healthCheckService.check).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ status: 'ok' });
  });
});
