import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { setupSwagger } from './../src/swagger.js';
import { UserEntity } from './../src/users/user.entity.js';

const ada = {
  name: 'Ada Lovelace',
  username: 'ada',
  email: 'ada@example.com',
  password: 'correct-horse',
};
const credentials = { email: ada.email, password: ada.password };

describe('Users and authentication (e2e)', () => {
  let app: INestApplication<App>;

  async function startApp() {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupSwagger(app);
    await app.init();
  }

  beforeEach(async () => {
    await startApp();
    await app
      .get(DataSource)
      .getRepository(UserEntity)
      .clear({ cascade: true });
  });

  afterEach(async () => {
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('registers, signs in and reads the signed-in user', async () => {
    const created = await http().post('/users').send(ada).expect(201);
    expect(created.headers.location).toBe('/users/me');
    expect(created.body).toEqual({
      id: expect.any(String),
      name: ada.name,
      username: ada.username,
      email: ada.email,
    });

    const token = await http()
      .post('/auth/tokens')
      .send(credentials)
      .expect(200);
    expect(token.body).toEqual({
      accessToken: expect.any(String),
      expiresIn: 3600,
    });

    await http()
      .get('/users/me')
      .auth(token.body.accessToken, { type: 'bearer' })
      .expect(200)
      .expect(created.body);
  });

  it('answers 400 to an invalid body', async () => {
    const res = await http()
      .post('/users')
      .send({ name: '  ', username: 'a b', email: 'nope', password: 'short' })
      .expect(400);
    expect(res.body.message).toHaveLength(4);

    await http().post('/auth/tokens').send({}).expect(400);
  });

  it('answers 409 to a duplicate email', async () => {
    await http().post('/users').send(ada).expect(201);
    await http()
      .post('/users')
      .send({ ...ada, username: 'ada2', email: 'ADA@example.com' })
      .expect(409)
      .expect(({ body }) =>
        expect(body.message).toBe('Email already registered'),
      );
  });

  it('answers 409 to a duplicate username, whatever its case', async () => {
    await http().post('/users').send(ada).expect(201);
    await http()
      .post('/users')
      .send({ ...ada, username: 'ADA', email: 'other@example.com' })
      .expect(409)
      .expect(({ body }) =>
        expect(body.message).toBe('Username already taken'),
      );
  });

  it('lets only one of two simultaneous registrations through', async () => {
    const responses = await Promise.all([
      http().post('/users').send(ada),
      http().post('/users').send(ada),
    ]);
    const statuses = responses.map((res) => res.status);
    expect(statuses).toHaveLength(2);
    expect(statuses).toEqual(expect.arrayContaining([201, 409]));
  });

  it('keeps users after a restart', async () => {
    await http().post('/users').send(ada).expect(201);

    await app.close();
    await startApp();

    await http().post('/auth/tokens').send(credentials).expect(200);
  });

  it('answers the same 401 to a wrong password and an unknown email', async () => {
    await http().post('/users').send(ada).expect(201);
    const wrong = await http()
      .post('/auth/tokens')
      .send({ ...credentials, password: 'wrong-password' })
      .expect(401);
    const unknown = await http()
      .post('/auth/tokens')
      .send({ ...credentials, email: 'nobody@example.com' })
      .expect(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('answers 401 without a valid token', async () => {
    await http().get('/users/me').expect(401);
    await http()
      .get('/users/me')
      .auth('not-a-jwt', { type: 'bearer' })
      .expect(401);
  });

  it('documents inputs and outputs', async () => {
    const { body } = await http().get('/docs-json').expect(200);
    const ref = (name: string) => ({
      'application/json': { schema: { $ref: `#/components/schemas/${name}` } },
    });
    const signUp = body.paths['/users'].post;
    const signIn = body.paths['/auth/tokens'].post;
    const me = body.paths['/users/me'].get;

    expect(signUp.requestBody.content).toEqual(ref('CreateUserDto'));
    expect(signUp.responses['201'].content).toEqual(ref('UserResponseDto'));
    expect(signIn.requestBody.content).toEqual(ref('CreateTokenDto'));
    expect(signIn.responses['200'].content).toEqual(ref('TokenResponseDto'));
    expect(me.responses['200'].content).toEqual(ref('UserResponseDto'));

    expect(body.security).toEqual([{ bearer: [] }]);
    expect(signUp.security).toEqual([{}]);
    expect(me.security).toBeUndefined();
  });
});
