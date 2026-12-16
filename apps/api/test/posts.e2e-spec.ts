import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { UserEntity } from './../src/users/user.entity.js';

const missingId = '3f0c8f5e-6a0e-4b57-9d0e-0d6f3f0a7c11';
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

describe('Posts (e2e)', () => {
  let app: INestApplication<App>;
  let ana: string;
  let bia: string;

  const http = () => request(app.getHttpServer());
  const bearer = { type: 'bearer' } as const;

  async function signUp(username: string): Promise<string> {
    const email = `${username}@example.com`;
    const password = 'correct-horse';
    await http()
      .post('/users')
      .send({ name: username, username, email, password })
      .expect(201);
    const { body } = await http()
      .post('/auth/tokens')
      .send({ email, password });
    return body.accessToken;
  }

  async function publish(title: string, tags: string[] = []) {
    const { body } = await http()
      .post('/posts')
      .auth(ana, bearer)
      .send({ title, description: 'Descrição', tags })
      .expect(201);
    return body;
  }

  async function titles(query: string): Promise<string[]> {
    const { body } = await http().get(`/posts?${query}`).expect(200);
    return body.items.map((post: { title: string }) => post.title);
  }

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  beforeEach(async () => {
    await app
      .get(DataSource)
      .getRepository(UserEntity)
      .clear({ cascade: true });
    ana = await signUp('ana');
    bia = await signUp('bia');
  });

  afterAll(() => app.close());

  it('publishes a post that anyone can read', async () => {
    const created = await http()
      .post('/posts')
      .auth(ana, bearer)
      .send({
        title: ' Olá ',
        description: 'Mundo',
        tags: ['React', ' react ', 'CSS'],
      })
      .expect(201);

    expect(created.headers.location).toBe(`/posts/${created.body.id}`);
    expect(created.body).toEqual({
      id: expect.any(String),
      title: 'Olá',
      description: 'Mundo',
      tags: ['React', 'CSS'],
      thumbnailUrl: null,
      author: { id: expect.any(String), name: 'ana', username: 'ana' },
      likesCount: 0,
      commentsCount: 0,
      likedByMe: false,
      createdAt: expect.any(String),
    });
    await http().get(created.headers.location).expect(200, created.body);
    const list = await http().get('/posts').expect(200);
    expect(list.body).toEqual({
      items: [created.body],
      meta: { page: 1, limit: 20, totalItems: 1, totalPages: 1 },
    });
  });

  it('asks visitors to sign in before they publish, like or comment', async () => {
    const { id } = await publish('Post');
    await http().post('/posts').send({}).expect(401);
    await http().put(`/posts/${id}/likes/me`).expect(401);
    await http().delete(`/posts/${id}/likes/me`).expect(401);
    await http().post(`/posts/${id}/comments`).send({ body: 'Oi' }).expect(401);
    await http()
      .put(`/posts/${id}/thumbnail`)
      .attach('file', png, 'a.png')
      .expect(401);
    // Even where it is optional, a bad token is not ignored.
    await http().get('/posts').auth('expired', bearer).expect(401);
  });

  it('searches title, description and tags, ignoring accents', async () => {
    await publish('Formulários básicos', ['Acessibilidade']);
    await publish('Servidor', ['Node.js']);

    await expect(titles('search=basicos')).resolves.toEqual([
      'Formulários básicos',
    ]);
    await expect(titles('search=formulario')).resolves.toHaveLength(1);
    await expect(titles('search=ACESSIB')).resolves.toHaveLength(1);
    await expect(titles('search=node.js')).resolves.toEqual(['Servidor']);
    await expect(titles('search=descricao')).resolves.toHaveLength(2);
    await expect(titles('search=descricao+servidor')).resolves.toHaveLength(1);
    await expect(titles('search=python')).resolves.toEqual([]);
    const hostile = encodeURIComponent(`' | !( & <-> \\`);
    await expect(titles(`search=${hostile}`)).resolves.toHaveLength(2);
  });

  it('filters by every tag, whatever their case', async () => {
    await publish('A', ['React', 'CSS']);
    await publish('B', ['React']);
    await publish('C');

    await expect(titles('tag=react')).resolves.toEqual(['B', 'A']);
    await expect(titles('tag=React&tag=CSS')).resolves.toEqual(['A']);
  });

  it('lists the most used tags', async () => {
    await publish('A', ['React', 'CSS']);
    await publish('B', ['React']);
    await http()
      .get('/tags')
      .expect(200, [
        { name: 'React', postsCount: 2 },
        { name: 'CSS', postsCount: 1 },
      ]);
    await http().get('/tags?limit=0').expect(400);
  });

  it('sorts and pages', async () => {
    const first = await publish('1');
    await publish('2');
    await publish('3');
    await http()
      .put(`/posts/${first.id}/likes/me`)
      .auth(bia, bearer)
      .expect(204);

    await expect(titles('')).resolves.toEqual(['3', '2', '1']);
    await expect(titles('sort=-likes')).resolves.toEqual(['1', '3', '2']);
    await expect(titles('limit=2&page=2')).resolves.toEqual(['1']);
    const { body } = await http().get('/posts?limit=2&page=2');
    expect(body.meta).toEqual({
      page: 2,
      limit: 2,
      totalItems: 3,
      totalPages: 2,
    });
    await http().get('/posts?limit=51').expect(400);
    await http().get('/posts?sort=title').expect(400);
  });

  it('counts one like per user', async () => {
    const { id } = await publish('Post');
    const url = `/posts/${id}/likes/me`;
    await http().put(url).auth(bia, bearer).expect(204);
    await http().put(url).auth(bia, bearer).expect(204);

    const seenBy = async (token: string) => {
      const { body } = await http().get(`/posts/${id}`).auth(token, bearer);
      return [body.likesCount, body.likedByMe];
    };
    await expect(seenBy(bia)).resolves.toEqual([1, true]);
    await expect(seenBy(ana)).resolves.toEqual([1, false]);

    await http().delete(url).auth(bia, bearer).expect(204);
    await http().delete(url).auth(bia, bearer).expect(204);
    await expect(seenBy(bia)).resolves.toEqual([0, false]);

    await http()
      .put(`/posts/${missingId}/likes/me`)
      .auth(bia, bearer)
      .expect(404);
  });

  it('keeps comments, oldest first', async () => {
    const { id } = await publish('Post');
    const url = `/posts/${id}/comments`;
    const first = await http()
      .post(url)
      .auth(bia, bearer)
      .send({ body: 'Um' })
      .expect(201);
    await http().post(url).auth(ana, bearer).send({ body: 'Dois' }).expect(201);

    expect(first.body.author).toEqual({
      id: expect.any(String),
      name: 'bia',
      username: 'bia',
    });
    await http().get(first.headers.location).expect(200, first.body);
    const { body } = await http().get(url).expect(200);
    expect(body.items.map((item: { body: string }) => item.body)).toEqual([
      'Um',
      'Dois',
    ]);
    const post = await http().get(`/posts/${id}`);
    expect(post.body.commentsCount).toBe(2);

    await http().post(url).auth(bia, bearer).send({ body: ' ' }).expect(400);
    const missing = `/posts/${missingId}/comments`;
    await http().get(missing).expect(404);
    await http()
      .post(missing)
      .auth(bia, bearer)
      .send({ body: 'Oi' })
      .expect(404);
  });

  it('stores, serves and replaces a thumbnail', async () => {
    const { id } = await publish('Post');
    const upload = () =>
      http()
        .put(`/posts/${id}/thumbnail`)
        .auth(ana, bearer)
        .attach('file', png, 'foto.png')
        .expect(200);

    await http().get(`/posts/${id}/thumbnail`).expect(404);
    const { body } = await upload();
    const image = await http().get(body.thumbnailUrl).expect(200);
    expect(image.headers['content-type']).toBe('image/png');
    expect(image.headers['cache-control']).toContain('immutable');
    expect(image.body).toEqual(png);

    const replaced = await upload();
    expect(replaced.body.thumbnailUrl).not.toBe(body.thumbnailUrl);
    await http().get(replaced.body.thumbnailUrl).expect(200);
  });

  it('refuses other files, large ones and other authors', async () => {
    const { id } = await publish('Post');
    const put = (token: string, postId = id) =>
      http().put(`/posts/${postId}/thumbnail`).auth(token, bearer);

    await put(ana).expect(400);
    await put(ana)
      .attach('file', Buffer.from('<script>'), {
        filename: 'a.png',
        contentType: 'image/png',
      })
      .expect(400);
    await put(ana)
      .attach('file', Buffer.alloc(5 * 1024 * 1024 + 1), 'a.png')
      .expect(413);
    await put(bia).attach('file', png, 'a.png').expect(403);
    await put(ana, missingId).attach('file', png, 'a.png').expect(404);
  });

  it('answers 400 and 404 to bad ids and bodies', async () => {
    await http().get('/posts/1').expect(400);
    await http().get(`/posts/${missingId}`).expect(404);
    await http().get(`/comments/${missingId}`).expect(404);
    const { body } = await http()
      .post('/posts')
      .auth(ana, bearer)
      .send({
        title: '',
        description: 'x',
        tags: ['a', 'b', 'c', 'd', 'e', 'f'],
      })
      .expect(400);
    expect(body.message).toHaveLength(2);
  });
});
