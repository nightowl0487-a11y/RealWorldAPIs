import { Controller, Get, Post, Delete, Param, Body, Request, UseGuards } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiBody } from '@nestjs/swagger';
import { CreateCommentRequestDto } from './dto/create-comment.dto';

@Controller('articles')
export class CommentsController {
  constructor(private commentsService: CommentsService) {}

  @Get(':slug/comments')
  @ApiOperation({ summary: '댓글 목록 조회', description: '특정 글(slug)의 댓글들을 최신순으로 조회합니다. 토큰 없이도 조회 가능합니다. comments 테이블에서 articleId로 필터링.' })
  findAll(@Param('slug') slug: string) { return this.commentsService.findAll(slug); }

  @ApiBearerAuth('access-token')
  @ApiBody({ type: CreateCommentRequestDto })
  @UseGuards(JwtAuthGuard)
  @Post(':slug/comments')
  @ApiOperation({ summary: '댓글 작성', description: '특정 글에 댓글을 작성합니다. body에 {"comment":{"body":"내용"}} 형식으로 보내야 합니다. 작성자 authorId는 토큰에서 가져옵니다.' })
  create(@Param('slug') slug: string, @Body() body: CreateCommentRequestDto, @Request() req: any) {
    const dto = (body as any)?.comment || body;
    return this.commentsService.create(slug, dto as any, req.user.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete(':slug/comments/:id')
  @ApiOperation({ summary: '댓글 삭제', description: '내가 쓴 댓글만 삭제할 수 있습니다. 작성자가 아니면 403 에러. commentId로 삭제.' })
  delete(@Param('slug') slug: string, @Param('id') id: string, @Request() req: any) {
    return this.commentsService.delete(slug, id, req.user.id);
  }
}