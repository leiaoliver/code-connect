import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaDto } from '../../common/pagination.dto.js';
import { AuthorResponseDto } from '../../users/dto/author-response.dto.js';

export class PostResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Formulários acessíveis em React' })
  title: string;

  @ApiProperty({ example: 'Como associar rótulos e erros.' })
  description: string;

  @ApiProperty({ type: [String], example: ['React', 'Acessibilidade'] })
  tags: string[];

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Path in this API, or null when the post has no image',
    example: '/posts/3f0c8f5e-6a0e-4b57-9d0e-0d6f3f0a7c11/thumbnail?v=a1.png',
  })
  thumbnailUrl: string | null;

  @ApiProperty({ type: AuthorResponseDto })
  author: AuthorResponseDto;

  @ApiProperty({ example: 12 })
  likesCount: number;

  @ApiProperty({ example: 3 })
  commentsCount: number;

  @ApiProperty({ description: 'Always false without a token' })
  likedByMe: boolean;

  @ApiProperty({ format: 'date-time' })
  createdAt: Date;
}

export class PostListResponseDto {
  @ApiProperty({ type: [PostResponseDto] })
  items: PostResponseDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}
