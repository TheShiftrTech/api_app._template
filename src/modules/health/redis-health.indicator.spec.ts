import { RedisHealthIndicator } from './redis-health.indicator';

describe('RedisHealthIndicator (unit)', () => {
  let indicator: RedisHealthIndicator;
  let redisService: { ping: jest.Mock };
  let session: { up: jest.Mock; down: jest.Mock };
  let healthIndicatorService: { check: jest.Mock };

  beforeEach(() => {
    session = {
      up: jest.fn().mockReturnValue({ redis: { status: 'up' } }),
      down: jest.fn().mockReturnValue({ redis: { status: 'down' } }),
    };
    healthIndicatorService = {
      check: jest.fn().mockReturnValue(session),
    };
    redisService = { ping: jest.fn() };

    indicator = new RedisHealthIndicator(
      redisService as never,
      healthIndicatorService as never,
    );
  });

  it('isHealthy() should mark up on PONG', async () => {
    redisService.ping.mockResolvedValue('PONG');
    await expect(indicator.isHealthy('redis')).resolves.toEqual({
      redis: { status: 'up' },
    });
    expect(session.up).toHaveBeenCalled();
  });

  it('isHealthy() should mark down on unexpected response', async () => {
    redisService.ping.mockResolvedValue('NOPE');
    await indicator.isHealthy('redis');
    expect(session.down).toHaveBeenCalled();
  });

  it('isHealthy() should mark down on error', async () => {
    redisService.ping.mockRejectedValue(new Error('connection refused'));
    await indicator.isHealthy('redis');
    expect(session.down).toHaveBeenCalledWith({
      message: 'connection refused',
    });
  });
});
