import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { BaseController } from '@core/base';
import { HealthCheckResponseDto } from './dto/health-check.response.dto';
import { RedisHealthIndicator } from './redis-health.indicator';

@ApiTags('Health')
@Controller('health')
export class HealthController extends BaseController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
    private readonly redis: RedisHealthIndicator,
  ) {
    super();
  }

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Liveness / readiness (Postgres + Redis)' })
  @ApiOkResponse({ type: HealthCheckResponseDto })
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
      () => this.redis.isHealthy('redis'),
    ]);
  }
}
