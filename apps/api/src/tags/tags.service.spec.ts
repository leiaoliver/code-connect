import { Repository } from 'typeorm';
import { PostEntity } from '../posts/post.entity.js';
import { TagsService } from './tags.service.js';

it('asks for at most the given number of tags', async () => {
  const tags = [{ name: 'React', postsCount: 2 }];
  const query = vi.fn().mockResolvedValue(tags);
  const service = new TagsService({
    query,
  } as unknown as Repository<PostEntity>);

  await expect(service.findMostUsed(5)).resolves.toBe(tags);
  expect(query).toHaveBeenCalledWith(expect.any(String), [5]);
});
