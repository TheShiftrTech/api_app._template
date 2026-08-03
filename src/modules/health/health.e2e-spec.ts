import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import {
  createE2eApp,
  TestAppContext,
} from '../../../test/utils/create-test-app';

interface HealthResponseBody {
  status: string;
  info: Record<string, unknown>;
  details: Record<string, unknown>;
}

describe('Health API (e2e)', () => {
  let context: TestAppContext;
  let app: INestApplication;

  beforeEach(async () => {
    context = await createE2eApp();
    app = context.app;
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /api/health', () => {
    it('should return 200 and Terminus health payload', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/health')
        .expect(200);

      const body = response.body as HealthResponseBody;

      expect(body.status).toBe('ok');
      expect(body.info).toMatchObject({
        database: { status: 'up' },
        redis: { status: 'up' },
      });
    });

    it('should echo x-request-id', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/health')
        .set('x-request-id', 'test-request-id')
        .expect(200);

      expect(response.headers['x-request-id']).toBe('test-request-id');
    });

    it('should return JSON content-type', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/health')
        .expect(200);

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });

    it('should return 404 for unknown routes', async () => {
      await request(app.getHttpServer()).get('/api/unknown-route').expect(404);
    });
  });
});
