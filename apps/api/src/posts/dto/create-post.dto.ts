import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/transforms.js';

export class CreatePostDto {
  @ApiProperty({ example: 'Formulários acessíveis em React', maxLength: 120 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @ApiProperty({ example: 'Como associar rótulos e erros.', maxLength: 5000 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  description: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['React', 'Acessibilidade'],
    maxItems: 5,
    default: [],
    description: 'Up to 30 characters each. Repeated ones are dropped.',
  })
  @Transform(({ value }: { value: unknown }) => cleanTags(value))
  @IsArray()
  @ArrayMaxSize(5)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(30, { each: true })
  tags: string[] = [];
}

/** Trims the tags and drops repeated ones, whatever their case. */
function cleanTags(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  const seen = new Set<string>();
  return value
    .map((tag: unknown) => (typeof tag === 'string' ? tag.trim() : tag))
    .filter((tag) => {
      if (typeof tag !== 'string') return true;
      const key = tag.toLowerCase();
      return !seen.has(key) && seen.add(key);
    });
}
