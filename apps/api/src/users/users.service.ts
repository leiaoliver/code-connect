import { randomUUID } from 'node:crypto';
import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { violatedConstraint } from '../common/database-errors.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UserEntity } from './user.entity.js';
import type { User } from './user.js';

/** Only `User` objects leave this class, except through `findCredentials()`. */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async create({
    name,
    username,
    email,
    password,
  }: CreateUserDto): Promise<User> {
    const user: User = {
      id: randomUUID(),
      name,
      username,
      email: normalizeEmail(email),
    };
    const passwordHash = await this.passwordHasher.hash(password);

    // No check beforehand: the unique constraints also cover two
    // simultaneous requests with the same email or username.
    try {
      await this.users.insert({ ...user, passwordHash });
    } catch (error) {
      switch (violatedConstraint(error, 'unique')) {
        case 'users_email_key':
          throw new ConflictException('Email already registered');
        case 'users_username_key':
          throw new ConflictException('Username already taken');
        default:
          throw error;
      }
    }
    return user;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.users.findOneBy({ id });
    return row ? toUser(row) : null;
  }

  /** For password sign-in only. */
  async findCredentials(
    email: string,
  ): Promise<{ user: User; passwordHash: string } | null> {
    const row = await this.users.findOneBy({ email: normalizeEmail(email) });
    return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
  }
}

const normalizeEmail = (email: string) =>
  email.trim().normalize('NFC').toLowerCase();

const toUser = ({ id, name, username, email }: UserEntity): User => ({
  id,
  name,
  username,
  email,
});
