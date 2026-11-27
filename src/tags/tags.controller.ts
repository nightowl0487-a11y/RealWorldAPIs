import { Controller, Get } from '@nestjs/common';
import { TagsService } from './tags.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller('tags')
export class TagsController {
  constructor(private tagsService: TagsService) {}

  @Get()
  @ApiOperation({
    summary: '태그 목록 (RealWorld 정식)',
    description: '모든 글의 tagList를 모아서 중복 없이 반환합니다. RealWorld 공식 스펙은 GET /api/tags이며, 프론트엔드 Popular Tags에 사용됩니다. articles/tags와 동일한 로직이지만 URL이 정식 스펙용.',
  })
  findAll() {
    return this.tagsService.findAll();
  }
}