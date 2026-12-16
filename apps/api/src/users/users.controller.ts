import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Get, Header, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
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
import { CreateUserDto } from './dto/create-user.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import type { User } from './user.js';
import { UsersService } from './users.service.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @ApiSecurity({})
  @Post()
  // The only route that reads a user is the signed-in user's own.
  @Header('Location', '/users/me')
  @ApiOperation({ summary: 'Register a user' })
  @ApiCreatedResponse({
    type: UserResponseDto,
    headers: {
      Location: {
        description: 'Where the user can be read after signing in',
        schema: { type: 'string', example: '/users/me' },
      },
    },
  })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiConflictResponse({
    type: ErrorResponseDto,
    description: 'Email already registered, or username already taken',
  })
  create(@Body() body: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.create(body);
  }

  @Get('me')
  @ApiOperation({ summary: 'Read the signed-in user' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Access token missing, invalid or expired',
  })
  me(@CurrentUser() user: User): UserResponseDto {
    return user;
  }
}
