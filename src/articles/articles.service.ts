import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Article } from './article.entity';
import { CreateArticleDto } from './dto/create-article.dto';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private articlesRepo: Repository<Article>,
    private dataSource: DataSource,
  ) {}

  private slugify(title: string) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  async findAll(query?: any) {
    const qb = this.articlesRepo.createQueryBuilder('article');
    qb.leftJoinAndSelect('article.author', 'author');

    if (query?.tag) {
      qb.andWhere('article.tagList LIKE :tag', { tag: `%${query.tag}%` });
    }
    if (query?.author) {
      qb.andWhere('author.username = :author', { author: query.author });
    }
    if (query?.favorited) {
      qb.leftJoin('article.favoritedBy', 'favUser')
        .andWhere('favUser.username = :favUsername', { favUsername: query.favorited });
    }

    qb.orderBy('article.createdAt', 'DESC');

    const totalCount = await qb.getCount();

    if (query?.limit) qb.take(parseInt(query.limit));
    if (query?.offset) qb.skip(parseInt(query.offset));

    const articles = await qb.getMany();

    articles.forEach((a) => {
      if (a.author) delete (a.author as any).password;
    });

    return { articles, articlesCount: totalCount };
  }

  async findTags() {
    const articles = await this.articlesRepo.find();
    const tagsSet = new Set<string>();
    articles.forEach((article) => {
      if (article.tagList) {
        article.tagList.forEach((tag) => tagsSet.add(tag));
      }
    });
    return { tags: Array.from(tagsSet) };
  }

  async findOne(slug: string) {
    const article = await this.articlesRepo.findOne({ 
      where: { slug },
      relations: { author: true }
    });
    if (!article) throw new NotFoundException('Article not found');
    if (article.author) delete (article.author as any).password;
    return { article };
  }

  async create(dto: CreateArticleDto, authorId: any) {
    if (!dto) {
      throw new BadRequestException('article 데이터가 없습니다. { article: { title, description, body } } 형식으로 보내세요.');
    }
    if (!dto.title) throw new BadRequestException('title은 필수입니다.');
    if (!dto.description) throw new BadRequestException('description은 필수입니다.');
    if (!dto.body) throw new BadRequestException('body는 필수입니다.');

    const slug = this.slugify(dto.title) + '-' + Date.now();
    const article = this.articlesRepo.create({
      slug,
      title: dto.title,
      description: dto.description,
      body: dto.body,
      tagList: dto.tagList || [],
      authorId,
    });
    await this.articlesRepo.save(article);
    const saved = await this.articlesRepo.findOne({ 
      where: { id: article.id },
      relations: { author: true }
    });
    if (saved?.author) delete (saved.author as any).password;
    return { article: saved };
  }

  async update(slug: string, dto: any, userId: any) {
    if (!dto) throw new BadRequestException('수정할 데이터가 없습니다.');
    
    const article = await this.articlesRepo.findOne({ where: { slug }, relations: { author: true } });
    if (!article) throw new NotFoundException('Article not found');
    if (String(article.authorId) !== String(userId)) throw new ForbiddenException('작성자가 아닙니다');

    if (dto.title) {
      article.title = dto.title;
      article.slug = this.slugify(dto.title) + '-' + Date.now();
    }
    if (dto.description) article.description = dto.description;
    if (dto.body) article.body = dto.body;
    if (dto.tagList) article.tagList = dto.tagList;

    await this.articlesRepo.save(article);
    if (article.author) delete (article.author as any).password;
    return { article };
  }

  async delete(slug: string, userId: any) {
    const article = await this.articlesRepo.findOne({ where: { slug } });
    if (!article) throw new NotFoundException('Article not found');
    if (String(article.authorId) !== String(userId)) throw new ForbiddenException('작성자가 아닙니다');
    await this.articlesRepo.remove(article);
    return { message: '삭제 성공' };
  }

  async getFeed(userId: any, query: any) {
    const follows = await this.dataSource
      .createQueryBuilder()
      .select('follows')
      .from('follows', 'follows')
      .where('follows.followerId = :userId', { userId })
      .getRawMany();

    const followingIds = follows.map((f: any) => f.followingId || f.follows_followingId);

    if (followingIds.length === 0) {
      return { articles: [], articlesCount: 0 };
    }

    const qb = this.articlesRepo.createQueryBuilder('article');
    qb.leftJoinAndSelect('article.author', 'author');
    qb.where('article.authorId IN (:...ids)', { ids: followingIds });
    qb.orderBy('article.createdAt', 'DESC');

    const totalCount = await qb.getCount();

    if (query?.limit) qb.take(parseInt(query.limit));
    if (query?.offset) qb.skip(parseInt(query.offset));

    const articles = await qb.getMany();

    articles.forEach((a) => {
      if (a.author) delete (a.author as any).password;
    });

    return { articles, articlesCount: totalCount };
  }
}