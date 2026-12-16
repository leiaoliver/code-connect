import { Public } from '@nestjs/authentication';
import { Body, Controller, Header, HttpCode, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  ErrorResponseDto,
  ValidationErrorResponseDto,
} from '../common/error-response.dto.js';
import { AuthService } from './auth.service.js';
import { CreateTokenDto } from './dto/create-token.dto.js';
import { TokenResponseDto } from './dto/token-response.dto.js';

@ApiTags('auth')
@Public()
@ApiSecurity({})
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // 200, not 201: the token is not stored, so there is no resource to locate.
  @Post('tokens')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Sign in and get an access token' })
  @ApiOkResponse({ type: TokenResponseDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Invalid email or password',
  })
  signIn(@Body() body: CreateTokenDto): Promise<TokenResponseDto> {
    return this.authService.signIn(body);
  }
}
