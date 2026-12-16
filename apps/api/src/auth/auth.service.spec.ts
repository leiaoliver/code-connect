import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { AuthService } from './auth.service.js';

const body = { email: 'ada@example.com', password: 'correct-horse' };
const token = { accessToken: 'jwt', expiresIn: 3600 };

function setup(found: unknown, valid: boolean) {
  const verify = vi.fn().mockResolvedValue(valid);
  const issue = vi.fn().mockResolvedValue(token);
  const service = new AuthService(
    {
      findCredentials: vi.fn().mockResolvedValue(found),
    } as unknown as UsersService,
    { verify } as unknown as PasswordHasher,
    { issue } as unknown as TokenService,
  );
  return { service, verify, issue };
}

describe('AuthService', () => {
  const found = { user: { id: '1' }, passwordHash: 'hashed' };

  it('issues a token for valid credentials', async () => {
    const { service, issue } = setup(found, true);

    await expect(service.signIn(body)).resolves.toEqual(token);
    expect(issue).toHaveBeenCalledWith('1', expect.anything());
  });

  it('rejects a wrong password', async () => {
    const { service, issue } = setup(found, false);

    await expect(service.signIn(body)).rejects.toThrow(UnauthorizedException);
    expect(issue).not.toHaveBeenCalled();
  });

  it('rejects an unknown email, still spending the time of a hash check', async () => {
    const { service, verify } = setup(null, false);

    await expect(service.signIn(body)).rejects.toThrow(UnauthorizedException);
    expect(verify).toHaveBeenCalledWith(body.password, undefined);
  });
});
