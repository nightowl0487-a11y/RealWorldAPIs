import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../articles/article.entity';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Article) private articlesRepo: Repository<Article>,
  ) {}

  async findAll() {
    const articles = await this.articlesRepo.find();
    const tagsSet = new Set<string>();
    articles.forEach(article => {
      if (article.tagList) {
        article.tagList.forEach(tag => tagsSet.add(tag));
      }
    });
    return { tags: Array.from(tagsSet) };
  }
}