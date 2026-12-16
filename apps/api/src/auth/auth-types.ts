import type { User } from '../users/user.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
    // Matches `refreshToken: false` in AppModule.
    refreshTokens: false;
  }
}
