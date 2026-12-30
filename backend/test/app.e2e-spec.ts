import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/configure-app.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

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

  afterEach(async () => {
    await app.close();
  });
});
