import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Login is required!');
    }
    if (user.role !== 'admin') {
      throw new ForbiddenException('Accessible only to administrators.');
    }
    return true;
  }
}