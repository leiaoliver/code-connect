import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException } from '@nestjs/common';
import { QueryFailedError, Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';
import { UsersService } from './users.service.js';

const ada = {
  name: 'Ada',
  username: 'ada',
  email: ' Ada@Example.com',
  password: 'correct-horse',
};
const row = {
  id: '3f0c8f5e-6a0e-4b57-9d0e-0d6f3f0a7c11',
  name: 'Ada',
  username: 'ada',
  email: 'ada@example.com',
  passwordHash: 'hashed',
};
const { passwordHash: _, ...user } = row;

const queryError = (code: string, constraint?: string) =>
  new QueryFailedError(
    'INSERT',
    [],
    Object.assign(new Error(), { code, constraint }),
  );

describe('UsersService', () => {
  const insert = vi.fn();
  const findOneBy = vi.fn();
  let service: UsersService;

  beforeEach(() => {
    insert.mockReset().mockResolvedValue({});
    findOneBy.mockReset().mockResolvedValue(null);
    service = new UsersService(
      { insert, findOneBy } as unknown as Repository<UserEntity>,
      {
        hash: vi.fn().mockResolvedValue('hashed'),
      } as unknown as PasswordHasher,
    );
  });

  it('stores the password hash without returning it', async () => {
    const created = await service.create(ada);

    expect(created).toEqual({ ...user, id: expect.any(String) });
    expect(insert).toHaveBeenCalledWith({ ...created, passwordHash: 'hashed' });
  });

  it.each([
    ['users_email_key', 'Email already registered'],
    ['users_username_key', 'Username already taken'],
  ])('reports a broken %s as a conflict', async (constraint, message) => {
    insert.mockRejectedValue(queryError('23505', constraint));

    await expect(service.create(ada)).rejects.toThrow(
      new ConflictException(message),
    );
  });

  it('passes other database errors on', async () => {
    const error = queryError('08006');
    insert.mockRejectedValue(error);

    await expect(service.create(ada)).rejects.toBe(error);
  });

  it('finds a user by id without the password hash', async () => {
    findOneBy.mockResolvedValue(row);

    await expect(service.findById(row.id)).resolves.toEqual(user);
  });

  it('finds credentials by normalized email', async () => {
    findOneBy.mockResolvedValue(row);

    await expect(service.findCredentials(ada.email)).resolves.toEqual({
      user,
      passwordHash: 'hashed',
    });
    expect(findOneBy).toHaveBeenCalledWith({ email: 'ada@example.com' });
  });

  it('returns null for an unknown user', async () => {
    await expect(service.findById(row.id)).resolves.toBeNull();
    await expect(service.findCredentials(ada.email)).resolves.toBeNull();
  });
});
