import { CurrentUser, Public } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import {
  ErrorResponseDto,
  ValidationErrorResponseDto,
} from '../common/error-response.dto.js';
import { PaginationQueryDto } from '../common/pagination.dto.js';
import type { User } from '../users/user.js';
import { CommentsService } from './comments.service.js';
import {
  CommentListResponseDto,
  CommentResponseDto,
} from './dto/comment-response.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

@ApiTags('comments')
@ApiNotFoundResponse({ type: ErrorResponseDto })
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('posts/:postId/comments')
  @Public()
  @ApiSecurity({})
  @ApiOperation({ summary: 'List the comments of a post, oldest first' })
  @ApiOkResponse({ type: CommentListResponseDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  findAll(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<CommentListResponseDto> {
    return this.commentsService.findAll(postId, query);
  }

  @Post('posts/:postId/comments')
  @ApiOperation({ summary: 'Comment on a post' })
  @ApiCreatedResponse({
    type: CommentResponseDto,
    headers: {
      Location: { schema: { type: 'string', example: '/comments/{id}' } },
    },
  })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiUnauthorizedResponse({
    type: ErrorResponseDto,
    description: 'Access token missing, invalid or expired',
  })
  async create(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Body() body: CreateCommentDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CommentResponseDto> {
    const comment = await this.commentsService.create(postId, user.id, body);
    response.location(`/comments/${comment.id}`);
    return comment;
  }

  @Get('comments/:id')
  @Public()
  @ApiSecurity({})
  @ApiOperation({ summary: 'Read a comment' })
  @ApiOkResponse({ type: CommentResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid id' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<CommentResponseDto> {
    return this.commentsService.findOne(id);
  }
}
