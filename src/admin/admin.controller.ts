import { Controller, Get, Put, Delete, Param, Query, UseGuards, NotFoundException, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    private adminService: AdminService,
  ) {}

  @Get('stats')
  @ApiOperation({ summary: 'Administrator - Dashboard Statistics' })
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('articles')
  @ApiOperation({ summary: 'Administrator - Article List (Search + Filter)' })
  async getAdminArticles(@Query() query: any) {
    return this.adminService.getArticles(query);
  }

  @Put('articles/:id/hide')
  @ApiOperation({ summary: 'Administrator - Hide Article' })
  async hideArticle(@Param('id') id: string) {
    return this.adminService.hideArticle(id);
  }

  @Put('articles/:id/publish')
  @ApiOperation({ summary: 'Administrator - Post Article' })
  async publishArticle(@Param('id') id: string) {
    return this.adminService.publishArticle(id);
  }

  @Delete('articles/:id')
  @ApiOperation({ summary: 'Administrator - Delete Article' })
  async deleteArticle(@Param('id') id: string) {
    return this.adminService.deleteArticle(id);
  }

  @Get('users')
  @ApiOperation({ summary: 'Administrator - All Users List', description: 'Only Show Users. All Users List.' })
  async getAllUsers() {
    const users = await this.usersRepo.find({
      order: { createdAt: 'ASC' } as any,
    });
    users.forEach((u: any) => delete u.password);
    return { users, usersCount: users.length };
  }

  @Put('users/:id/block')
  @ApiOperation({ summary: 'Administrator - User Block' })
  async blockUser(@Param('id') id: string) {
    const user = await this.usersRepo.findOne({ where: { id } as any });
    if (!user) throw new NotFoundException('User not found');
    if ((user as any).role === 'admin') throw new ForbiddenException('Administrators cannot be blocked.');
    (user as any).isBlocked = true;
    await this.usersRepo.save(user);
    delete (user as any).password;
    return { message: `${user.username} Blocking complete`, user };
  }

  @Put('users/:id/unblock')
  @ApiOperation({ summary: 'Administrator - Unblock user' })
  async unblockUser(@Param('id') id: string) {
    const user = await this.usersRepo.findOne({ where: { id } as any });
    if (!user) throw new NotFoundException('User not found');
    (user as any).isBlocked = false;
    await this.usersRepo.save(user);
    delete (user as any).password;
    return { message: `${user.username} Unblock User Complete`, user };
  }
}