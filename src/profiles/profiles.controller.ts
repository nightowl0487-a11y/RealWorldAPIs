import { Controller, Get, Post, Delete, Param, Request, UseGuards } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@Controller('profiles')
export class ProfilesController {
  constructor(private profilesService: ProfilesService) {}

  @Get(':username')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '프로필 조회', description: 'username으로 프로필을 조회합니다. 토큰이 있으면 following 여부도 함께 반환합니다. 토큰 없이도 조회 가능 (following은 false).' })
  getProfile(@Param('username') username: string, @Request() req: any) {
    return this.profilesService.getProfile(username, req.user?.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post(':username/follow')
  @ApiOperation({ summary: '팔로우 하기', description: 'username 유저를 팔로우합니다. follows 테이블에 followerId(나), followingId(상대) 1줄 추가. 이미 팔로우했으면 중복 추가 안 됨. 토큰 필수!' })
  follow(@Param('username') username: string, @Request() req: any) {
    return this.profilesService.follow(username, req.user.id);
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Delete(':username/follow')
  @ApiOperation({ summary: '언팔로우 하기', description: 'username 유저를 언팔로우합니다. follows 테이블에서 해당 줄 삭제. 토큰 필수!' })
  unfollow(@Param('username') username: string, @Request() req: any) {
    return this.profilesService.unfollow(username, req.user.id);
  }
}