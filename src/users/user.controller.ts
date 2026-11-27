import { Body, Controller, Get, Put, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserRequestDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({
    summary: '현재 로그인한 내 정보 조회',
    description: 'JWT 토큰으로 현재 로그인한 유저의 정보를 조회합니다. 헤더에 Authorization: Token <jwt> 또는 Bearer <jwt>를 넣어야 합니다. 토큰이 없거나 유효하지 않으면 401 에러.',
  })
  @ApiResponse({ status: 200, description: '내 정보 조회 성공' })
  @ApiResponse({ status: 401, description: '토큰이 없거나 유효하지 않음' })
  getCurrentUser(@Request() req: any) {
    return this.usersService.getCurrentUser(req.user.id);
  }

  @ApiBearerAuth('access-token')
  @ApiBody({ type: UpdateUserRequestDto })
  @UseGuards(JwtAuthGuard)
  @Put()
  @ApiOperation({
    summary: '내 정보 수정',
    description: '로그인한 유저의 정보를 수정합니다. email, username, bio, image, password 중 하나만 보내도 되고, 전체를 다 보내도 됩니다. Object.assign으로 있는 것만 덮어씌우므로 부분 수정이 가능합니다. 이메일/유저네임 중복 시 409 에러.',
  })
  @ApiResponse({ status: 200, description: '수정 성공 - 수정된 유저 정보와 새 토큰 반환' })
  @ApiResponse({ status: 409, description: '이메일 또는 유저네임이 이미 존재함' })
  updateCurrentUser(@Request() req: any, @Body() body: UpdateUserRequestDto) {
    const dto = (body as any)?.user || body;
    return this.usersService.updateCurrentUser(req.user.id, dto as any);
  }
}