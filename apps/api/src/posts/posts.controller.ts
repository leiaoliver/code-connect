import { Authenticate, CurrentUser, Public } from '@nestjs/authentication';
import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  Param,
  ParseFilePipe,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
  ApiProduces,
  ApiQuery,
  ApiSecurity,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import {
  ErrorResponseDto,
  ValidationErrorResponseDto,
} from '../common/error-response.dto.js';
import type { User } from '../users/user.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { ListPostsQueryDto } from './dto/list-posts-query.dto.js';
import {
  PostListResponseDto,
  PostResponseDto,
} from './dto/post-response.dto.js';
import { PostsService } from './posts.service.js';
import type { ImageFile } from './thumbnail-storage.js';

const maxThumbnailBytes = 5 * 1024 * 1024;

@ApiTags('posts')
@ApiUnauthorizedResponse({
  type: ErrorResponseDto,
  description: 'Access token missing, invalid or expired',
})
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @Authenticate({ optional: true })
  @ApiSecurity({})
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List and search posts' })
  @ApiOkResponse({ type: PostListResponseDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  findAll(
    @Query() query: ListPostsQueryDto,
    @CurrentUser() user: User | null,
  ): Promise<PostListResponseDto> {
    return this.postsService.findAll(query, user?.id);
  }

  @Get(':id')
  @Authenticate({ optional: true })
  @ApiSecurity({})
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Read a post' })
  @ApiOkResponse({ type: PostResponseDto })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid id' })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User | null,
  ): Promise<PostResponseDto> {
    return this.postsService.findOne(id, user?.id);
  }

  @Post()
  @ApiOperation({ summary: 'Publish a post' })
  @ApiCreatedResponse({
    type: PostResponseDto,
    headers: {
      Location: { schema: { type: 'string', example: '/posts/{id}' } },
    },
  })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  async create(
    @Body() body: CreatePostDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PostResponseDto> {
    const post = await this.postsService.create(body, user.id);
    response.location(`/posts/${post.id}`);
    return post;
  }

  @Put(':id/thumbnail')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: maxThumbnailBytes } }),
  )
  @ApiOperation({ summary: 'Set or replace the image of your post' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'PNG, JPEG or WebP, up to 5 MB',
        },
      },
    },
  })
  @ApiOkResponse({ type: PostResponseDto })
  @ApiBadRequestResponse({
    type: ErrorResponseDto,
    description: 'Invalid id, no file, or not a PNG, JPEG or WebP image',
  })
  @ApiForbiddenResponse({
    type: ErrorResponseDto,
    description: 'The post belongs to someone else',
  })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  @ApiPayloadTooLargeResponse({ type: ErrorResponseDto })
  replaceThumbnail(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          // Reads the content: neither the name nor the declared type counts.
          new FileTypeValidator({
            fileType: /^image\/(png|jpeg|webp)$/,
            overrideMimeType: true,
          }),
        ],
      }),
    )
    file: ImageFile,
  ): Promise<PostResponseDto> {
    return this.postsService.replaceThumbnail(id, user.id, file);
  }

  @Get(':id/thumbnail')
  @Public()
  @ApiSecurity({})
  @ApiOperation({ summary: 'Read the image of a post' })
  @ApiQuery({
    name: 'v',
    required: false,
    description: 'Version, as in `thumbnailUrl`: lets browsers keep the image',
  })
  @ApiProduces('image/png', 'image/jpeg', 'image/webp')
  @ApiOkResponse({ schema: { type: 'string', format: 'binary' } })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid id' })
  @ApiNotFoundResponse({
    type: ErrorResponseDto,
    description: 'No such post, or it has no image',
  })
  async readThumbnail(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('v') requested: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    const { content, type, version } =
      await this.postsService.readThumbnail(id);
    response.set({
      'Cache-Control':
        requested === version
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    return new StreamableFile(content, { type });
  }

  @Put(':id/likes/me')
  @HttpCode(204)
  @ApiOperation({ summary: 'Like a post' })
  @ApiNoContentResponse({ description: 'Liked, now or before' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid id' })
  @ApiNotFoundResponse({ type: ErrorResponseDto })
  like(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    return this.postsService.like(id, user.id);
  }

  @Delete(':id/likes/me')
  @HttpCode(204)
  @ApiOperation({ summary: 'Take back a like' })
  @ApiNoContentResponse({ description: 'Not liked any more' })
  @ApiBadRequestResponse({ type: ErrorResponseDto, description: 'Invalid id' })
  unlike(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    return this.postsService.unlike(id, user.id);
  }
}
