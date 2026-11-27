import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SignUpDto } from './sign-up.dto';
import { LoginDto } from './login-dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('signup')
  @ApiOperation({
    summary: '회원가입',
    description: '새로운 유저를 생성합니다. 이메일과 유저네임은 중복될 수 없으며, 비밀번호는 8자 이상이어야 합니다. 비밀번호는 bcrypt로 자동 해싱되어 DB에 저장됩니다. 성공 시 JWT 토큰을 함께 반환하여 바로 로그인 상태가 됩니다.',
  })
  @ApiResponse({ status: 201, description: '회원가입 성공 - 유저 정보와 토큰 반환' })
  @ApiResponse({ status: 409, description: '이메일 또는 유저네임이 이미 존재함 (중복)' })
  signUp(@Body() dto: SignUpDto) {
    return this.usersService.signUp(dto);
  }

  @Post('login')
  @ApiOperation({
    summary: '로그인',
    description: '이메일과 비밀번호로 로그인합니다. 이메일이 존재하지 않거나 비밀번호가 틀리면 404 에러를 반환합니다. 성공 시 JWT 토큰을 반환하며, 이 토큰을 이후 API 호출 시 Authorization 헤더에 넣어 사용합니다.',
  })
  @ApiResponse({ status: 201, description: '로그인 성공 - 유저 정보와 토큰 반환' })
  @ApiResponse({ status: 404, description: '유저가 없거나 비밀번호가 틀림' })
  login(@Body() dto: LoginDto) {
    return this.usersService.login(dto);
  }
}