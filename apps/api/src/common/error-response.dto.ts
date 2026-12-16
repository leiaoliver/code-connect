import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Shape of the body Nest sends for every `HttpException`. */
export class ErrorResponseDto {
  @ApiProperty({ example: 401 })
  statusCode: number;

  @ApiProperty({ example: 'Unauthorized' })
  message: string;

  @ApiPropertyOptional({ example: 'Unauthorized' })
  error?: string;

  @ApiPropertyOptional({
    description: 'Machine-readable code, sent by the authentication guard',
    example: 'missing_credentials',
  })
  errorCode?: string;
}

export class ValidationErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ type: [String], example: ['email must be an email'] })
  message: string[];

  @ApiProperty({ example: 'Bad Request' })
  error: string;
}
