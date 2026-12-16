import { randomUUID } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { violatedConstraint } from '../common/database-errors.js';
import {
  PaginationQueryDto,
  paginationMeta,
} from '../common/pagination.dto.js';
import { PostEntity } from '../posts/post.entity.js';
import { toAuthor } from '../users/dto/author-response.dto.js';
import { CommentEntity } from './comment.entity.js';
import {
  CommentListResponseDto,
  CommentResponseDto,
} from './dto/comment-response.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

/** Only the public columns of the author: never the email or the password hash. */
const withAuthor = {
  relations: { author: true },
  select: {
    id: true,
    postId: true,
    body: true,
    createdAt: true,
    author: { id: true, name: true, username: true },
  },
} as const;

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(CommentEntity)
    private readonly comments: Repository<CommentEntity>,
    @InjectRepository(PostEntity)
    private readonly posts: Repository<PostEntity>,
  ) {}

  /** Oldest first, as a conversation reads. */
  async findAll(
    postId: string,
    query: PaginationQueryDto,
  ): Promise<CommentListResponseDto> {
    if (!(await this.posts.existsBy({ id: postId }))) {
      throw new NotFoundException('Post not found');
    }
    const [comments, totalItems] = await this.comments.findAndCount({
      ...withAuthor,
      where: { postId },
      order: { createdAt: 'ASC', id: 'ASC' },
      take: query.limit,
      skip: (query.page - 1) * query.limit,
    });
    return {
      items: comments.map(toComment),
      meta: paginationMeta(query, totalItems),
    };
  }

  async findOne(id: string): Promise<CommentResponseDto> {
    const comment = await this.comments.findOne({
      ...withAuthor,
      where: { id },
    });
    if (!comment) throw new NotFoundException('Comment not found');
    return toComment(comment);
  }

  async create(
    postId: string,
    authorId: string,
    { body }: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    const id = randomUUID();
    try {
      await this.comments.insert({ id, postId, authorId, body });
    } catch (error) {
      if (violatedConstraint(error, 'foreignKey') === 'comments_post_id_fkey') {
        throw new NotFoundException('Post not found');
      }
      throw error;
    }
    return this.findOne(id);
  }
}

const toComment = ({
  id,
  postId,
  body,
  author,
  createdAt,
}: CommentEntity): CommentResponseDto => ({
  id,
  postId,
  body,
  author: toAuthor(author),
  createdAt,
});
