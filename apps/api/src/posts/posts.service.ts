import { randomUUID } from 'node:crypto';
import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type SelectQueryBuilder } from 'typeorm';
import { CommentEntity } from '../comments/comment.entity.js';
import { violatedConstraint } from '../common/database-errors.js';
import { paginationMeta } from '../common/pagination.dto.js';
import { toAuthor } from '../users/dto/author-response.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { ListPostsQueryDto } from './dto/list-posts-query.dto.js';
import {
  PostListResponseDto,
  PostResponseDto,
} from './dto/post-response.dto.js';
import { PostLikeEntity } from './post-like.entity.js';
import { PostEntity } from './post.entity.js';
import { toPrefixQuery } from './search-query.js';
import { ThumbnailStorage, type ImageFile } from './thumbnail-storage.js';

/** Extra columns of `postsFor()`. PostgreSQL sends counts as strings. */
type PostCounts = {
  likes_count: string;
  comments_count: string;
  liked_by_me: boolean;
};

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);

  constructor(
    @InjectRepository(PostEntity)
    private readonly posts: Repository<PostEntity>,
    @InjectRepository(PostLikeEntity)
    private readonly likes: Repository<PostLikeEntity>,
    private readonly thumbnails: ThumbnailStorage,
  ) {}

  /** `viewerId` is the signed-in user, if any: it decides `likedByMe`. */
  async findAll(
    query: ListPostsQueryDto,
    viewerId?: string,
  ): Promise<PostListResponseDto> {
    const { search, tag, sort, page, limit } = query;
    const builder = this.postsFor(viewerId);

    const words = toPrefixQuery(search ?? '');
    if (words) {
      builder.andWhere(
        `post_search_vector(post.title, post.description, post.tags) @@ (
          to_tsquery('portuguese_unaccent', :words)
          || to_tsquery('simple_unaccent', :words)
        )`,
        { words },
      );
    }
    if (tag?.length) {
      builder.andWhere(
        `(SELECT array_agg(lower(t)) FROM unnest(post.tags) t) @> :tags::text[]`,
        { tags: tag.map((name) => name.toLowerCase()) },
      );
    }

    const totalItems = await builder.getCount();
    if (sort === '-likes') builder.orderBy('likes_count', 'DESC');
    builder
      .addOrderBy('post.createdAt', 'DESC')
      // Posts of the same moment keep their order from page to page.
      .addOrderBy('post.id', 'DESC')
      .limit(limit)
      .offset((page - 1) * limit);

    return {
      items: await toResponses(builder),
      meta: paginationMeta(query, totalItems),
    };
  }

  async findOne(id: string, viewerId?: string): Promise<PostResponseDto> {
    const [post] = await toResponses(
      this.postsFor(viewerId).andWhere('post.id = :id', { id }),
    );
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async create(
    { title, description, tags }: CreatePostDto,
    authorId: string,
  ): Promise<PostResponseDto> {
    const id = randomUUID();
    await this.posts.insert({ id, authorId, title, description, tags });
    return this.findOne(id, authorId);
  }

  async like(postId: string, userId: string): Promise<void> {
    try {
      // A repeated like changes nothing.
      await this.likes
        .createQueryBuilder()
        .insert()
        .values({ postId, userId })
        .orIgnore()
        .execute();
    } catch (error) {
      if (violatedConstraint(error, 'foreignKey')) {
        throw new NotFoundException('Post not found');
      }
      throw error;
    }
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.likes.delete({ postId, userId });
  }

  async replaceThumbnail(
    id: string,
    userId: string,
    { buffer, mimetype }: ImageFile,
  ): Promise<PostResponseDto> {
    const post = await this.posts.findOneBy({ id });
    if (!post) throw new NotFoundException('Post not found');
    if (post.authorId !== userId) {
      throw new ForbiddenException('Only the author can change the thumbnail');
    }

    const thumbnailFile = await this.thumbnails.save(buffer, mimetype);
    try {
      await this.posts.update({ id }, { thumbnailFile });
    } catch (error) {
      await this.removeThumbnail(thumbnailFile);
      throw error;
    }
    if (post.thumbnailFile) await this.removeThumbnail(post.thumbnailFile);
    return this.findOne(id, userId);
  }

  async readThumbnail(
    id: string,
  ): Promise<{ content: Buffer; type: string; version: string }> {
    const post = await this.posts.findOneBy({ id });
    const file =
      post?.thumbnailFile && (await this.thumbnails.read(post.thumbnailFile));
    if (!file) throw new NotFoundException('Thumbnail not found');
    return { ...file, version: post.thumbnailFile! };
  }

  /** A file left behind is not worth failing the request for. */
  private async removeThumbnail(name: string): Promise<void> {
    try {
      await this.thumbnails.remove(name);
    } catch (error) {
      this.logger.warn(`Could not remove the thumbnail ${name}`, error);
    }
  }

  /** Posts with their author and counts, in a single query. */
  private postsFor(viewerId?: string): SelectQueryBuilder<PostEntity> {
    return (
      this.posts
        .createQueryBuilder('post')
        .innerJoin('post.author', 'author')
        // Only the public columns: never the email or the password hash.
        .addSelect(['author.id', 'author.name', 'author.username'])
        .addSelect(
          (query) =>
            query
              .select('COUNT(*)')
              .from(PostLikeEntity, 'l')
              .where('l.postId = post.id'),
          'likes_count',
        )
        .addSelect(
          (query) =>
            query
              .select('COUNT(*)')
              .from(CommentEntity, 'c')
              .where('c.postId = post.id'),
          'comments_count',
        )
        .addSelect(
          `EXISTS (SELECT 1 FROM post_likes mine WHERE mine.post_id = post.id AND mine.user_id = :viewerId)`,
          'liked_by_me',
        )
        .setParameter('viewerId', viewerId ?? null)
    );
  }
}

async function toResponses(
  builder: SelectQueryBuilder<PostEntity>,
): Promise<PostResponseDto[]> {
  const { entities, raw } = await builder.getRawAndEntities<PostCounts>();
  return entities.map((post, index) => ({
    id: post.id,
    title: post.title,
    description: post.description,
    tags: post.tags,
    thumbnailUrl: post.thumbnailFile
      ? `/posts/${post.id}/thumbnail?v=${encodeURIComponent(post.thumbnailFile)}`
      : null,
    author: toAuthor(post.author),
    likesCount: Number(raw[index].likes_count),
    commentsCount: Number(raw[index].comments_count),
    likedByMe: raw[index].liked_by_me,
    createdAt: post.createdAt,
  }));
}
