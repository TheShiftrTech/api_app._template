import { registerAs } from '@nestjs/config';

function resolveSwaggerEnabled(nodeEnv: string): boolean {
  if (process.env.SWAGGER_ENABLED === 'true') {
    return true;
  }
  if (process.env.SWAGGER_ENABLED === 'false') {
    return false;
  }
  return nodeEnv !== 'production';
}

export interface AppConfig {
  nodeEnv: string;
  port: number;
  apiPrefix: string;
  swaggerEnabled: boolean;
  swaggerPath: string;
  corsOrigin: string[];
  throttleTtl: number;
  throttleLimit: number;
}

export const appConfig = registerAs('app', (): AppConfig => {
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  const corsRaw = process.env.CORS_ORIGIN?.trim();

  return {
    nodeEnv,
    port: Number(process.env.APP_PORT ?? 3000),
    apiPrefix: process.env.APP_API_PREFIX ?? 'api',
    swaggerEnabled: resolveSwaggerEnabled(nodeEnv),
    swaggerPath: process.env.SWAGGER_PATH ?? 'docs',
    corsOrigin: corsRaw
      ? corsRaw
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean)
      : ['*'],
    throttleTtl: Number(process.env.THROTTLE_TTL ?? 60_000),
    throttleLimit: Number(process.env.THROTTLE_LIMIT ?? 100),
  };
});
