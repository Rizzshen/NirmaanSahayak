import { PGlite } from '@electric-sql/pglite';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/configure-app.js';
import { DB } from './../src/db/db.module.js';
import { users } from './../src/db/schema.js';

const ram = {
  name: 'Ram',
  email: 'ram@example.com',
  password: 'correct-horse',
};

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  // Real Postgres running in memory, set up by the real migrations.
  const db = drizzle(new PGlite());

  beforeAll(async () => {
    await migrate(db, { migrationsFolder: './drizzle' });
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DB)
      .useValue(db)
      .compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => db.delete(users));
  afterAll(() => app.close());

  const post = (path: string, body: object = {}) =>
    request(app.getHttpServer()).post(`/api/auth/${path}`).send(body);
  const me = (cookie = '') =>
    request(app.getHttpServer()).get('/api/auth/me').set('Cookie', cookie);
  const cookieOf = (res: request.Response) =>
    res.get('Set-Cookie')![0].split(';')[0];

  it('signs up, stays logged in, and stores only a hash', async () => {
    const res = await post('signup', ram).expect(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      name: 'Ram',
      email: 'ram@example.com',
    });
    expect(res.get('Set-Cookie')![0]).toMatch(/HttpOnly.*SameSite=Lax/);
    await me(cookieOf(res)).expect(200, res.body);

    const [row] = await db.select().from(users);
    expect(row.passwordHash).not.toContain(ram.password);
  });

  it('logs in whatever the email capitals', async () => {
    await post('signup', ram);
    const res = await post('login', { ...ram, email: ' RAM@Example.com' });
    expect(res.status).toBe(200);
    await me(cookieOf(res)).expect(200);
  });

  it('rejects a second account with the same email', async () => {
    await post('signup', ram);
    await post('signup', { ...ram, email: 'Ram@example.com' }).expect(409);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await post('signup', ram);
    const wrong = await post('login', { ...ram, password: 'nope' }).expect(401);
    const unknown = await post('login', {
      ...ram,
      email: 'sita@example.com',
    }).expect(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it.each([
    ['short password', { ...ram, password: '1234567' }],
    ['bad email', { ...ram, email: 'ram' }],
    ['blank name', { ...ram, name: '  ' }],
    ['empty body', {}],
  ])('rejects sign-up with a %s', (_, body) =>
    post('signup', body).expect(400),
  );

  it('rejects missing, edited, expired and wrongly signed tokens', async () => {
    const res = await post('signup', ram);
    const jwt = app.get(JwtService, { strict: false });
    const sub = (res.body as { id: string }).id;
    await me().expect(401);
    await me(cookieOf(res).replace(/\.[^.]+$/, '.AAAA')).expect(401);
    await me(`session=${jwt.sign({ sub }, { expiresIn: -1 })}`).expect(401);
    await me(`session=${jwt.sign({ sub }, { secret: 'other' })}`).expect(401);
  });

  it('rejects a valid token whose user was deleted', async () => {
    const res = await post('signup', ram);
    await db.delete(users);
    await me(cookieOf(res)).expect(401);
  });

  it('clears the cookie on logout', async () => {
    const res = await post('logout').expect(204);
    expect(res.get('Set-Cookie')![0]).toMatch(/^session=;.*1970/);
  });
});
