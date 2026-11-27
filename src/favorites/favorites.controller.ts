import { Controller, Post, Delete, Param, Request, UseGuards } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller('articles/:slug')
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post('favorite')
  @ApiOperation({ summary: '좋아요 누르기', description: '글에 좋아요를 누릅니다. favorites 테이블에 userId, articleId 1줄 추가. 이미 눌렀으면 중복 카운트 안 됨. 반환 시 favorited:true, favoritesCount 증가.' })
  favorite(@Param('slug') slug: string, @Request() req: any) {
    return this.favoritesService.favorite(slug, req.user.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete('favorite')
  @ApiOperation({ summary: '좋아요 취소', description: '글 좋아요를 취소합니다. favorites 테이블에서 해당 줄 삭제. 반환 시 favorited:false, favoritesCount 감소.' })
  unfavorite(@Param('slug') slug: string, @Request() req: any) {
    return this.favoritesService.unfavorite(slug, req.user.id);
  }
}