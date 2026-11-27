import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { User } from './user.entity';
import { SignUpDto } from './sign-up.dto';
import { LoginDto } from './login-dto';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';
import { ConflictException } from '@nestjs/common'; // 맨 위에 추가!

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
    private jwtService: JwtService,
  ) { }

  async signUp(dto: SignUpDto) {
    // 1. 중복 체크 - 이메일
    const emailExists = await this.repo.findOne({ where: { email: dto.email } });
    if (emailExists) {
      throw new ConflictException('Email already exists');
    }

    // 2. 중복 체크 - 유저네임
    const usernameExists = await this.repo.findOne({ where: { username: dto.username } });
    if (usernameExists) {
      throw new ConflictException('Username already exists');
    }

    // 3. 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.repo.create({
      username: dto.username,
      email: dto.email,
      password: hashedPassword,
    });

    await this.repo.save(user);

    // 4. 토큰까지 같이 주기 (RealWorld 정석)
    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    return {
      user: {
        email: user.email,
        username: user.username,
        bio: null,
        image: null,
        token,
      },
    };
  }
  
  async login(dto: LoginDto) {
    const user = await this.repo.findOne({
      where: { email: dto.email },
      select: {
        id: true,
        email: true,
        username: true,
        password: true,
        bio: true,
        image: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new NotFoundException('Wrong password');
    }

    const token = this.jwtService.sign({
      id: user.id,
      email: user.email,
      username: user.username,
    });

    return {
      user: {
        email: user.email,
        username: user.username,
        bio: (user as any).bio || null,
        image: (user as any).image || null,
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
        token: this.jwtService.sign({ id: user.id, email: user.email, username: user.username }),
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
        token: this.jwtService.sign({ id: user.id, email: user.email, username: user.username }),
      },
    };
  }

}