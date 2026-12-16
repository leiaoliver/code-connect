import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { PostLikeEntity } from './post-like.entity.js';
import { PostEntity } from './post.entity.js';
import { PostsService } from './posts.service.js';
import { ThumbnailStorage } from './thumbnail-storage.js';

const image = { buffer: Buffer.from('png'), mimetype: 'image/png' };

// The queries are covered by the e2e tests, against PostgreSQL.
describe('PostsService thumbnails', () => {
  const findOneBy = vi.fn();
  const update = vi.fn();
  const storage = { save: vi.fn(), read: vi.fn(), remove: vi.fn() };
  let service: PostsService;

  beforeEach(() => {
    vi.resetAllMocks();
    storage.save.mockResolvedValue('new.png');
    findOneBy.mockResolvedValue({
      id: 'post',
      authorId: 'ana',
      thumbnailFile: 'old.png',
    });
    service = new PostsService(
      { findOneBy, update } as unknown as Repository<PostEntity>,
      {} as Repository<PostLikeEntity>,
      storage as unknown as ThumbnailStorage,
    );
    vi.spyOn(service, 'findOne').mockResolvedValue({} as never);
  });

  it('replaces the file and deletes the previous one', async () => {
    await service.replaceThumbnail('post', 'ana', image);

    expect(update).toHaveBeenCalledWith(
      { id: 'post' },
      { thumbnailFile: 'new.png' },
    );
    expect(storage.remove).toHaveBeenCalledExactlyOnceWith('old.png');
  });

  it('deletes the new file when the update fails', async () => {
    update.mockRejectedValue(new Error('database down'));

    await expect(
      service.replaceThumbnail('post', 'ana', image),
    ).rejects.toThrow('database down');
    expect(storage.remove).toHaveBeenCalledExactlyOnceWith('new.png');
  });

  it('refuses anyone but the author, without storing the file', async () => {
    await expect(
      service.replaceThumbnail('post', 'bia', image),
    ).rejects.toThrow(ForbiddenException);
    expect(storage.save).not.toHaveBeenCalled();
  });

  it('answers not found when the file is gone', async () => {
    storage.read.mockResolvedValue(null);

    await expect(service.readThumbnail('post')).rejects.toThrow(
      NotFoundException,
    );
  });
});
