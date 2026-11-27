import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';

@Entity('follows')
@Unique(['followerId', 'followingId'])
export class Follow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  followerId: string; // 팔로우 하는 사람

  @Column()
  followingId: string; // 팔로우 당하는 사람
}