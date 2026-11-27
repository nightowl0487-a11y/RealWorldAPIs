import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity('favorites')
@Unique(['userId', 'articleId'])
export class Favorite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  articleId: string;
}