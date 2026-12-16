import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateTokenDto {
  @ApiProperty({ example: 'ada@example.com', format: 'email' })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'correct-horse-battery',
    format: 'password',
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;
}
