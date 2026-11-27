import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Follow } from './follow.entity';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Follow) private followsRepo: Repository<Follow>,
  ) {}

  async getProfile(username: string, currentUserId?: string) {
    const user = await this.usersRepo.findOne({ where: { username } });
    if (!user) throw new NotFoundException('Profile not found');

    let following = false;
    if (currentUserId) {
      const follow = await this.followsRepo.findOne({
        where: { followerId: currentUserId, followingId: user.id },
      });
      following = !!follow;
    }

    return {
      profile: {
        username: user.username,
        bio: (user as any).bio || null,
        image: (user as any).image || null,
        following,
      },
    };
  }

  async follow(username: string, currentUserId: string) {
    const user = await this.usersRepo.findOne({ where: { username } });
    if (!user) throw new NotFoundException('Profile not found');

    const existing = await this.followsRepo.findOne({
      where: { followerId: currentUserId, followingId: user.id },
    });
    if (!existing) {
      const follow = this.followsRepo.create({
        followerId: currentUserId,
        followingId: user.id,
      });
      await this.followsRepo.save(follow);
    }

    return this.getProfile(username, currentUserId);
  }

  async unfollow(username: string, currentUserId: string) {
    const user = await this.usersRepo.findOne({ where: { username } });
    if (!user) throw new NotFoundException('Profile not found');

    await this.followsRepo.delete({
      followerId: currentUserId,
      followingId: user.id,
    });

    return this.getProfile(username, currentUserId);
  }
}