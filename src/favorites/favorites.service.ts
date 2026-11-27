import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../articles/article.entity';
import { Favorite } from './favorite.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Article) private articlesRepo: Repository<Article>,
    @InjectRepository(Favorite) private favoritesRepo: Repository<Favorite>,
  ) {}

  async favorite(slug: string, userId: string) {
    const article = await this.articlesRepo.findOne({ where: { slug } });
    if (!article) throw new NotFoundException('Article not found');

    const existing = await this.favoritesRepo.findOne({
      where: { userId, articleId: article.id },
    });
    if (!existing) {
      const fav = this.favoritesRepo.create({ userId, articleId: article.id });
      await this.favoritesRepo.save(fav);
    }

    const favoritesCount = await this.favoritesRepo.count({
      where: { articleId: article.id },
    });

    if (article.author) delete (article.author as any).password;
    return {
      article: {
        ...article,
        favorited: true,
        favoritesCount,
      },
    };
  }

  async unfavorite(slug: string, userId: string) {
    const article = await this.articlesRepo.findOne({ where: { slug } });
    if (!article) throw new NotFoundException('Article not found');

    await this.favoritesRepo.delete({ userId, articleId: article.id });

    const favoritesCount = await this.favoritesRepo.count({
      where: { articleId: article.id },
    });

    if (article.author) delete (article.author as any).password;
    return {
      article: {
        ...article,
        favorited: false,
        favoritesCount,
      },
    };
  }
}