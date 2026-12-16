import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { UserEntity } from '../users/user.entity.js';

@Entity('posts')
@Index('posts_created_at_idx', ['createdAt', 'id'])
// Over an expression, which TypeORM cannot describe: see the migration.
@Index('posts_search_idx', { synchronize: false })
export class PostEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'posts_pkey' })
  id: string;

  @Index('posts_author_id_idx')
  @Column({ type: 'uuid', name: 'author_id' })
  authorId: string;

  @ManyToOne(() => UserEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'author_id',
    foreignKeyConstraintName: 'posts_author_id_fkey',
  })
  author: UserEntity;

  @Column({ type: 'varchar', length: 120 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', array: true })
  tags: string[];

  /** Name of the image in the uploads folder. */
  @Column({ type: 'text', name: 'thumbnail_file', nullable: true })
  thumbnailFile: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;
}
