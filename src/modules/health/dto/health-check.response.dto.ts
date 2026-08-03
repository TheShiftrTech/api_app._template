import { ApiProperty } from '@nestjs/swagger';

export class HealthCheckResponseDto {
  @ApiProperty({ example: 'ok', enum: ['ok', 'error'] })
  status!: string;

  @ApiProperty({
    example: {
      database: { status: 'up' },
      redis: { status: 'up' },
    },
  })
  info!: Record<string, unknown>;

  @ApiProperty({ example: {} })
  error!: Record<string, unknown>;

  @ApiProperty({
    example: {
      database: { status: 'up' },
      redis: { status: 'up' },
    },
  })
  details!: Record<string, unknown>;
}
