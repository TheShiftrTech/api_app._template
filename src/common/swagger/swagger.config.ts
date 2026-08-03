import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { AppConfig } from '@config/app.config';

export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const documentConfig = new DocumentBuilder()
    .setTitle('Template API')
    .setDescription('NestJS monolith API template documentation')
    .setVersion('0.0.1')
    .build();

  return SwaggerModule.createDocument(app, documentConfig);
}

export function setupSwagger(
  app: INestApplication,
  appConfig: AppConfig,
): void {
  if (!appConfig.swaggerEnabled) {
    return;
  }

  const document = createOpenApiDocument(app);

  SwaggerModule.setup(appConfig.swaggerPath, app, document, {
    useGlobalPrefix: true,
    jsonDocumentUrl: `${appConfig.swaggerPath}/json`,
  });
}
