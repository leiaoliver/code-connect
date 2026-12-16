import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostEntity } from '../posts/post.entity.js';
import { TagResponseDto } from './dto/tag.dto.js';

/** Tags have no table: they are the ones that posts use. */
@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly posts: Repository<PostEntity>,
  ) {}

  /** Most used first. "react" and "React" are one tag, spelled as most posts do. */
  findMostUsed(limit: number): Promise<TagResponseDto[]> {
    return this.posts.query<TagResponseDto[]>(
      `SELECT mode() WITHIN GROUP (ORDER BY tag) AS "name",
              COUNT(*)::int AS "postsCount"
       FROM posts, unnest(tags) AS tag
       GROUP BY lower(tag)
       ORDER BY "postsCount" DESC, "name"
       LIMIT $1`,
      [limit],
    );
  }
}
