import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/configure-app.js';
import { DB } from './../src/db/db.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const db = { execute: vi.fn() };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(DB)
      .useValue(db)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  it('/api (GET)', () => {
    return request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Hello World!');
  });

  it('/ (GET) serves the API docs', async () => {
    const server = app.getHttpServer();
    await request(server)
      .get('/')
      .expect(200)
      .expect(/cdn\.jsdelivr\.net.*swagger-ui-bundle\.js/);
    const doc = await request(server).get('/openapi.json').expect(200);
    expect(doc.body.paths).toHaveProperty('/api');
  });

  it('/api/health (GET) reports a reachable database', () => {
    db.execute.mockResolvedValueOnce({ rows: [] });
    return request(app.getHttpServer()).get('/api/health').expect(200);
  });

  it('/api/health (GET) returns 503 without leaking the cause', async () => {
    db.execute.mockRejectedValueOnce(new Error('secret-host refused'));
    const res = await request(app.getHttpServer())
      .get('/api/health')
      .expect(503);
    expect(res.text).not.toContain('secret-host');
  });

  afterEach(async () => {
    await app.close();
  });
});
