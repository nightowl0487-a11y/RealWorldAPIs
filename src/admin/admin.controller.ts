import { Controller, Get, Put, Param, UseGuards, NotFoundException, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(@InjectRepository(User) private usersRepo: Repository<User>) {}

  @Get('users')
  @ApiOperation({ summary: '관리자 - 전체 유저 목록', description: 'admin만 볼 수 있음. 모든 유저 목록.' })
  async getAllUsers() {
    const users = await this.usersRepo.find({
      order: { createdAt: 'ASC' },
    });
    // password 제거
    users.forEach((u: any) => delete u.password);
    return { users, usersCount: users.length };
  }

  @Put('users/:id/block')
  @ApiOperation({ summary: '관리자 - 유저 차단' })
  async blockUser(@Param('id') id: string) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.role === 'admin') throw new ForbiddenException('관리자는 차단할 수 없습니다.');
    
    user.isBlocked = true;
    await this.usersRepo.save(user);
    delete (user as any).password;
    return { message: `${user.username} 차단 완료`, user };
  }

  @Put('users/:id/unblock')
  @ApiOperation({ summary: '관리자 - 유저 차단 해제' })
  async unblockUser(@Param('id') id: string) {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    
    user.isBlocked = false;
    await this.usersRepo.save(user);
    delete (user as any).password;
    return { message: `${user.username} 차단 해제 완료`, user };
  }
}