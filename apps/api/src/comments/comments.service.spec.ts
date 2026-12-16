import { NotFoundException } from '@nestjs/common';
import { QueryFailedError, Repository } from 'typeorm';
import { PostEntity } from '../posts/post.entity.js';
import { CommentEntity } from './comment.entity.js';
import { CommentsService } from './comments.service.js';

const author = { id: 'ana', name: 'Ana', username: 'ana' };
const row = {
  id: '1',
  postId: 'post',
  body: 'Oi',
  createdAt: new Date(0),
  author: { ...author, email: 'ana@example.com', passwordHash: 'hashed' },
};

describe('CommentsService', () => {
  const insert = vi.fn();
  const service = new CommentsService(
    {
      insert,
      findOne: vi.fn().mockResolvedValue(row),
    } as unknown as Repository<CommentEntity>,
    {
      existsBy: vi.fn().mockResolvedValue(false),
    } as unknown as Repository<PostEntity>,
  );

  it('returns the comment without private data of the author', async () => {
    insert.mockResolvedValue({});
    await expect(
      service.create('post', 'ana', { body: 'Oi' }),
    ).resolves.toEqual({ ...row, author });
  });

  it('answers not found when the post does not exist', async () => {
    insert.mockRejectedValue(
      new QueryFailedError(
        'INSERT',
        [],
        Object.assign(new Error(), {
          code: '23503',
          constraint: 'comments_post_id_fkey',
        }),
      ),
    );
    await expect(service.create('post', 'ana', { body: 'Oi' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(
      service.findAll('post', { page: 1, limit: 20 }),
    ).rejects.toThrow(NotFoundException);
  });
});
