import { Column, Entity, PrimaryColumn, Unique } from 'typeorm';
import type { User } from './user.js';

/** Row of the `users` table. Holds the password hash, so never return it. */
@Entity('users')
@Unique('users_email_key', ['email'])
@Unique('users_username_key', ['username'])
export class UserEntity implements User {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'users_pkey' })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  username: string;

  /** Always normalized by `UsersService`. */
  @Column({ type: 'text' })
  email: string;

  @Column({ type: 'text', name: 'password_hash' })
  passwordHash: string;
}
