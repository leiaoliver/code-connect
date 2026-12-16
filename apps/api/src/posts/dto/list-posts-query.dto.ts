import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/pagination.dto.js';

export const postSorts = ['-createdAt', '-likes'] as const;
export type PostSort = (typeof postSorts)[number];

export class ListPostsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description:
      'Full text search over title, description and tags. Ignores accents, and the start of a word is enough.',
    example: 'acessib',
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;

  @ApiPropertyOptional({
    type: [String],
    description: 'Repeat it to require several tags (`?tag=React&tag=CSS`)',
    maxItems: 10,
  })
  // A single value arrives as a string.
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? [value] : value,
  )
  @IsOptional()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  tag?: string[];

  @ApiPropertyOptional({ enum: postSorts, default: '-createdAt' })
  @IsIn(postSorts)
  sort: PostSort = '-createdAt';
}
