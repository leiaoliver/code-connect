import { ApiProperty } from '@nestjs/swagger';

/** What anyone may see about a user: no email. */
export class AuthorResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Ada Lovelace' })
  name: string;

  @ApiProperty({ example: 'ada' })
  username: string;
}

export const toAuthor = ({
  id,
  name,
  username,
}: AuthorResponseDto): AuthorResponseDto => ({ id, name, username });
