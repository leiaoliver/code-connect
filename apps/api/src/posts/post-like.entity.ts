import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { UserEntity } from '../users/user.entity.js';
import { PostEntity } from './post.entity.js';

/** The primary key allows one like per user and post. */
@Entity('post_likes')
export class PostLikeEntity {
  @PrimaryColumn({
    type: 'uuid',
    name: 'post_id',
    primaryKeyConstraintName: 'post_likes_pkey',
  })
  postId: string;

  @Index('post_likes_user_id_idx')
  @PrimaryColumn({
    type: 'uuid',
    name: 'user_id',
    primaryKeyConstraintName: 'post_likes_pkey',
  })
  userId: string;

  @ManyToOne(() => PostEntity, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'post_id',
    foreignKeyConstraintName: 'post_likes_post_id_fkey',
  })
  post: PostEntity;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'post_likes_user_id_fkey',
  })
  user: UserEntity;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
