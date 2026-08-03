import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import { AppModule } from '@app/app.module';
import { setupSwagger } from '@common/swagger';
import { AppConfig } from '@config/app.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const logger = app.get(Logger);
  app.useLogger(logger);

  const configService = app.get(ConfigService);
  const appConfig = configService.getOrThrow<AppConfig>('app');

  app.enableCors({
    origin:
      appConfig.corsOrigin.length === 1 && appConfig.corsOrigin[0] === '*'
        ? true
        : appConfig.corsOrigin,
    credentials: true,
  });

  if (appConfig.nodeEnv === 'production' || appConfig.nodeEnv === 'staging') {
    app.use(
      helmet({
        contentSecurityPolicy: false,
        crossOriginEmbedderPolicy: false,
      }),
    );
  }

  app.setGlobalPrefix(appConfig.apiPrefix);
  setupSwagger(app, appConfig);
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  await app.listen(appConfig.port, '0.0.0.0');
  logger.log(
    `Application listening on port ${appConfig.port} (${appConfig.nodeEnv})`,
  );
}

void bootstrap();
