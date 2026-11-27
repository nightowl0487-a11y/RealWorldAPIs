import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('로그인이 필요합니다.');
    }
    if (user.role !== 'admin') {
      throw new ForbiddenException('관리자만 접근 가능합니다.');
    }
    return true;
  }
}