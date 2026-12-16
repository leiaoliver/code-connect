import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Trim } from '../../common/transforms.js';

export class CreateUserDto {
  @ApiProperty({ example: 'Ada Lovelace', maxLength: 100 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: 'ada',
    minLength: 3,
    maxLength: 30,
    pattern: '^[a-z0-9_]+$',
    description: 'Public and unique. Uppercase letters become lowercase.',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @Matches(/^[a-z0-9_]{3,30}$/, {
    message:
      'username must have 3 to 30 characters: letters without accents, digits or _',
  })
  username: string;

  @ApiProperty({ example: 'ada@example.com', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'correct-horse-battery',
    format: 'password',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password: string;
}
