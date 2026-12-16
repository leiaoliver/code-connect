import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { CreateTokenDto } from './dto/create-token.dto.js';
import { TokenResponseDto } from './dto/token-response.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async signIn({ email, password }: CreateTokenDto): Promise<TokenResponseDto> {
    const found = await this.usersService.findCredentials(email);
    // With no account, verify() checks a dummy hash, so the response time
    // does not reveal which emails are registered.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!found || !valid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.tokenService.issue(found.user.id, {
      method: 'password',
      claims: { amr: ['pwd'] },
    });
  }
}
