import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Article } from '../articles/article.entity';
import { Favorite } from '../favorites/favorite.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Article) private articlesRepo: Repository<Article>,
    @InjectRepository(Favorite) private favoritesRepo: Repository<Favorite>,
  ) {}

  async getStats() {
    const [totalArticles, totalUsers, totalFavorites] = await Promise.all([
      this.articlesRepo.count(),
      this.usersRepo.count(),
      this.favoritesRepo.count(),
    ]);
    const hiddenCount = await this.articlesRepo.count({ where: { isHidden: true } as any }).catch(() => 0);
    return { totalArticles, totalUsers, totalFavorites, hiddenCount, reviewCount: 0 };
  }

  async getArticles(query: any) {
    const { search, status, limit = 20, offset = 0 } = query;
    const qb = this.articlesRepo.createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .orderBy('article.createdAt', 'DESC');
    if (search) {
      qb.andWhere('(article.title ILIKE :search OR article.slug ILIKE :search)', { search: `%${search}%` });
    }
    if (status === 'hidden') qb.andWhere('article.isHidden = true');
    if (status === 'published') qb.andWhere('(article.isHidden = false OR article.isHidden IS NULL)');
    qb.take(Number(limit)).skip(Number(offset));
    const [articles, articlesCount] = await qb.getManyAndCount();
    return { articles, articlesCount };
  }

  async hideArticle(id: string) {
    const a = await this.articlesRepo.findOne({ where: { id } as any });
    if (!a) throw new NotFoundException('Article not found');
    (a as any).isHidden = true;
    return this.articlesRepo.save(a);
  }

  async publishArticle(id: string) {
    const a = await this.articlesRepo.findOne({ where: { id } as any });
    if (!a) throw new NotFoundException('Article not found');
    (a as any).isHidden = false;
    return this.articlesRepo.save(a);
  }

  async deleteArticle(id: string) {
    const a = await this.articlesRepo.findOne({ where: { id } as any });
    if (!a) throw new NotFoundException('Article not found');
    return this.articlesRepo.remove(a);
  }

  async getUsers() { return this.usersRepo.find({ order: { id: 'ASC' } }); }

  async blockUser(id: string) {
    const u = await this.usersRepo.findOne({ where: { id } as any });
    if (!u) throw new NotFoundException('User not found');
    (u as any).isBlocked = true;
    return this.usersRepo.save(u);
  }

  async unblockUser(id: string) {
    const u = await this.usersRepo.findOne({ where: { id } as any });
    if (!u) throw new NotFoundException('User not found');
    (u as any).isBlocked = false;
    return this.usersRepo.save(u);
  }
}