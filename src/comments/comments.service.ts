import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { Article } from '../articles/article.entity';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
    constructor(
        @InjectRepository(Comment) private commentsRepo: Repository<Comment>,
        @InjectRepository(Article) private articlesRepo: Repository<Article>,
    ) { }

    async create(slug: string, dto: any, authorId: string) {
        const article = await this.articlesRepo.findOne({ where: { slug } });
        if (!article) throw new NotFoundException('Article not found');
        if (!dto?.body) throw new NotFoundException('Comment body is required');

        const comment = this.commentsRepo.create({
            body: dto.body,
            authorId,
            articleId: article.id,
        });
        await this.commentsRepo.save(comment);
        if (comment.author) delete (comment.author as any).password;
        return { comment };
    }

    async findAll(slug: string) {
        const article = await this.articlesRepo.findOne({ where: { slug } });
        if (!article) throw new NotFoundException('Article not found');

        const comments = await this.commentsRepo.find({
            where: { articleId: article.id },
            order: { createdAt: 'DESC' },
        });
        comments.forEach(c => {
            if (c.author) delete (c.author as any).password;
        });
        return { comments };
    }

    async delete(slug: string, commentId: string, userId: string) {
        const article = await this.articlesRepo.findOne({ where: { slug } });
        if (!article) throw new NotFoundException('Article not found');

        const comment = await this.commentsRepo.findOne({ where: { id: commentId } });
        if (!comment) throw new NotFoundException('Comment not found');
        if (comment.authorId !== userId) throw new ForbiddenException('작성자가 아닙니다');

        await this.commentsRepo.remove(comment);
        return { message: '삭제 성공' };
    }
}