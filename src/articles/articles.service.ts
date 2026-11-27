import { Injectable, NotFoundException, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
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
  ) { }

  private slugify(title: string) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  async findAll(query?: any, currentUserId?: any) {
    const qb = this.articlesRepo.createQueryBuilder('article');
    qb.leftJoinAndSelect('article.author', 'author');
    qb.leftJoinAndSelect('article.favoritedBy', 'favoritedBy'); // favoritedBy도 같이 불러와야 Count 셀 수 있어!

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

    // ★★★ 여기서 favorited, favoritesCount 만드는 곳! ★★★
    const mappedArticles = articles.map((article: any) => {
      if (article.author) delete (article.author as any).password;

      return {
        ...article,
        favorited: currentUserId ? article.favoritedBy?.some((u: any) => String(u.id) === String(currentUserId)) : false,
        favoritesCount: article.favoritedBy?.length || 0,
      };
    });

    return { articles: mappedArticles, articlesCount: totalCount };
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
    if (!dto) throw new BadRequestException('article 데이터 없음');
    if (!dto.title) throw new BadRequestException('title 필수');
    if (!dto.description) throw new BadRequestException('description 필수');
    if (!dto.body) throw new BadRequestException('body 필수');

    try {
      // ★ author 체크도 try 안에! ★
      const author: any = await this.dataSource.getRepository('users' as any).findOne({ where: { id: authorId } } as any);

      if (!author) {
        throw new NotFoundException(`작성자 ID ${authorId}가 users 테이블에 없습니다. 다시 로그인하세요.`);
      }

      if (author.isBlocked) {
        throw new ForbiddenException('차단된 계정은 글을 쓸 수 없습니다.');
      }

      const slug = this.slugify(dto.title) + '-' + Date.now();
      const article: any = this.articlesRepo.create({
        slug,
        title: dto.title,
        description: dto.description,
        body: dto.body,
        tagList: dto.tagList || [],
        authorId,
      } as any);

      await this.articlesRepo.save(article);

      const saved: any = await this.articlesRepo.findOne({
        where: { id: article.id },
        relations: { author: true }
      });
      if (saved?.author) delete saved.author.password;
      return { article: saved };

    } catch (error: any) {
      // 우리가 의도적으로 던진 에러는 그대로!
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) {
        throw error;
      }
      // ★ DB 에러 잡기! ★
      if (error.code === '23503') {
        throw new BadRequestException(`Foreign key 에러: authorId ${authorId}가 존재하지 않습니다. 토큰이 만료됐을 수 있습니다. 다시 로그인하세요.`);
      }
      if (error.code === '23505') {
        throw new ConflictException('이미 존재하는 slug입니다.');
      }
      console.error('Create article error:', error);
      throw new BadRequestException(error.message || '글 작성 실패');
    }
  }
  async update(slug: string, dto: any, userId: any) {
    if (!dto) throw new BadRequestException('수정할 데이터가 없습니다.');

    try {
      const article: any = await this.articlesRepo.findOne({
        where: { slug },
        relations: { author: true }
      } as any);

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

    } catch (error: any) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) {
        throw error;
      }
      if (error.code === '23505') {
        throw new ConflictException('이미 존재하는 slug입니다.');
      }
      console.error('Update article error:', error);
      throw new BadRequestException(error.message || '글 수정 실패');
    }
  }
  async delete(slug: string, userId: any) {
    try {
      const article: any = await this.articlesRepo.findOne({ where: { slug } } as any);
      if (!article) throw new NotFoundException('Article not found');
      if (String(article.authorId) !== String(userId)) throw new ForbiddenException('작성자가 아닙니다');

      await this.articlesRepo.remove(article);
      return { message: '삭제 성공' };

    } catch (error: any) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      console.error('Delete article error:', error);
      throw new BadRequestException(error.message || '글 삭제 실패');
    }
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