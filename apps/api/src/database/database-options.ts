import type { DataSourceOptions } from 'typeorm';
import { CommentEntity } from '../comments/comment.entity.js';
import { PostLikeEntity } from '../posts/post-like.entity.js';
import { PostEntity } from '../posts/post.entity.js';
import { UserEntity } from '../users/user.entity.js';
import { CreateUsers1797379200000 } from './migrations/1797379200000-create-users.js';
import { AddUsernameToUsers1797465600000 } from './migrations/1797465600000-add-username-to-users.js';
import { CreatePosts1797465600001 } from './migrations/1797465600001-create-posts.js';
import { AddPostsSearch1797465600002 } from './migrations/1797465600002-add-posts-search.js';

/**
 * Shared by the app and the TypeORM CLI (`data-source.ts`).
 * Add every new entity and migration to the lists here.
 */
export const databaseOptions = (url: string) =>
  ({
    type: 'postgres',
    url,
    entities: [UserEntity, PostEntity, PostLikeEntity, CommentEntity],
    migrations: [
      CreateUsers1797379200000,
      AddUsernameToUsers1797465600000,
      CreatePosts1797465600001,
      AddPostsSearch1797465600002,
    ],
    // The schema changes through migrations only.
    synchronize: false,
  }) satisfies DataSourceOptions;
