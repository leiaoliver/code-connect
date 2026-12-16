import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.js';
import { UsersService } from '../users/users.service.js';

/** Tells the global authentication guard which user a bearer token belongs to. */
@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super({ realm: 'code-connect' });
    registry.registerProvider(this);
  }

  // Runs once the signature and claims check out; null rejects the token.
  async validate({ sub }: JwtClaims): Promise<User | null> {
    return sub ? this.usersService.findById(sub) : null;
  }
}
