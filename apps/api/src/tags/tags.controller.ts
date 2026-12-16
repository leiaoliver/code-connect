import { Public } from '@nestjs/authentication';
import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ValidationErrorResponseDto } from '../common/error-response.dto.js';
import { ListTagsQueryDto, TagResponseDto } from './dto/tag.dto.js';
import { TagsService } from './tags.service.js';

@ApiTags('tags')
@Public()
@ApiSecurity({})
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get()
  @ApiOperation({ summary: 'List the most used tags' })
  @ApiOkResponse({ type: [TagResponseDto] })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  findMostUsed(
    @Query() { limit }: ListTagsQueryDto,
  ): Promise<TagResponseDto[]> {
    return this.tagsService.findMostUsed(limit);
  }
}
