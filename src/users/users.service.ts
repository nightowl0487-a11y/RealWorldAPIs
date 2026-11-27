import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from './user.entity';
import { SignUpDto } from './sign-up.dto';
import { LoginDto } from './login-dto';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
    private jwtService: JwtService,
  ) { }

  async signUp(dto: SignUpDto) {
    const emailExists = await this.repo.findOne({ where: { email: dto.email } });
    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    const usernameExists = await this.repo.findOne({ where: { username: dto.username } });
    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 첫 번째 가입자는 admin!
    const userCount = await this.repo.count();

    const user: any = this.repo.create({
      username: dto.username,
      email: dto.email,
      password: hashedPassword,
      bio: null,
      image: null,
      role: userCount === 0 ? 'admin' : 'user',
      isBlocked: false,
    } as any);
    await this.repo.save(user);

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    return {
      user: {
        email: user.email,
        username: user.username,
        bio: null,
        image: null,
        token,
        role: user.role,
      },
    };
  }

  async login(dto: LoginDto) {
    const user: any = await this.repo.findOne({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        username: true,
        password: true,
        bio: true,
        image: true,
        role: true,
        isBlocked: true,
      } as any,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isBlocked) {
      throw new ForbiddenException('차단된 계정입니다. 관리자에게 문의하세요.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new NotFoundException('Wrong password');
    }

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    return {
      user: {
        email: user.email,
        username: user.username,
        bio: user.bio || null,
        image: user.image || null,
        token,
      },
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.repo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return {
      user: {
        email: user.email,
        username: user.username,
        bio: (user as any).bio || null,
        image: (user as any).image || null,
        token: this.jwtService.sign({
          id: user.id,
          email: user.email,
          username: user.username,
          role: (user as any).role
        }),
      },
    };
  }

  async updateCurrentUser(userId: string, dto: UpdateUserDto) {
    const user = await this.repo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (!dto) throw new NotFoundException('Body is empty');

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    Object.assign(user, dto);
    await this.repo.save(user);

    return {
      user: {
        email: user.email,
        username: user.username,
        bio: (user as any).bio || null,
        image: (user as any).image || null,
        token: this.jwtService.sign({
          id: user.id,
          email: user.email,
          username: user.username,
          role: (user as any).role
        }),
      },
    };
  }
}