import { Controller, Get, Post, Put, Delete, Param, Body, Request, UseGuards, Query } from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleRequestDto } from './dto/create-article.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';

@Controller('articles')
export class ArticlesController {
  constructor(private articlesService: ArticlesService) {}

  @Get('tags')
  @ApiOperation({ summary: '태그목록 (articles/tags)', description: '모든 기사에 있는 tagList를 중복 없이 반환. frontend Popular Tags 표시용.' })
  findTags() { 
    return this.articlesService.findTags(); 
  }

  @Get()
  @ApiOperation({ summary: '글 목록 filter', description: '모든 글을 최신순으로 filter한다. Query로 tag, author, favorited, limit, offset filter가 가능합니다. ex: /articles?tag=dragons&author=hong&limit=10&offset=0' })
  @ApiQuery({ name: 'tag', required: false, description: 'tag filter, 예: dragons' })
  @ApiQuery({ name: 'author', required: false, description: '작성자 username filter, ex: hong (My Posts용)' })
  @ApiQuery({ name: 'favorited', required: false, description: '즐겨찾기한 user의 username filter (Favorited Posts용)' })
  @ApiQuery({ name: 'limit', required: false, description: '한번에 몇개 가져올지 설정 (default 20)' })
  @ApiQuery({ name: 'offset', required: false, description: '몇개 건너뛸지 (default 0, nagination 용)' })
  findAll(@Query() query: any, @Request() req: any) {
    const userId = req.user?.id;
    return this.articlesService.findAll(query, userId);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get('feed')
  @ApiOperation({ summary: '팔로우 피드', description: '내가 follow한 user들이 쓴 글만 보여줍니다. follows table에서 나의 followerId로 찾아서 그 사람들의 글만 filter합니다. follow한 사람이 없으면 empty array 반환합니다. token required!' })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'offset', required: false })
  getFeed(@Request() req: any, @Query() query: any) { 
    return this.articlesService.getFeed(req.user.id, query); 
  }

  @Get(':slug')
  @ApiOperation({ summary: '글 상세 조회', description: 'slug로 글 하나를 상세 조회합니다. 작성자 정보(author)에서 password는 제거하고 반환합니다.' })
  findOne(@Param('slug') slug: string) { 
    return this.articlesService.findOne(slug); 
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: '글 작성', description: '새 글을 작성합니다. title, description, body, tagList(선택)를 받습니다. slug는 제목을 소문자+하이픈+타임스탬프로 자동 생성됩니다. 토큰 필수!' })
  create(@Body() body: CreateArticleRequestDto, @Request() req: any) { 
    return this.articlesService.create(body.article, req.user.id); 
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Put(':slug')
  @ApiOperation({ summary: '글 수정', description: '내가 쓴 글을 수정합니다. 작성자가 아니면 403 에러. title을 바꾸면 slug도 새로 생성됩니다. title, description, body, tagList 중 하나만 보내도 부분 수정됩니다.' })
  update(@Param('slug') slug: string, @Body() body: CreateArticleRequestDto, @Request() req: any) { 
    return this.articlesService.update(slug, body.article, req.user.id); 
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete(':slug')
  @ApiOperation({ summary: '글 삭제', description: '내가 쓴 글을 삭제합니다. 작성자가 아니면 403 에러. 삭제 시 comments 테이블의 해당 글 댓글들도 CASCADE로 같이 삭제됩니다.' })
  delete(@Param('slug') slug: string, @Request() req: any) { 
    return this.articlesService.delete(slug, req.user.id); 
  }
}