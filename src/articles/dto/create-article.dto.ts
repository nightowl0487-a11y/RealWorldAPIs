import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateArticleDto {
  @ApiProperty({ example: 'How to train your dragon' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Ever wonder how?' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'You have to believe' })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiProperty({ example: ['reactjs', 'dragons'], required: false })
  @IsOptional()
  @IsArray()
  tagList?: string[];
}

export class CreateArticleRequestDto {
  @ApiProperty({ type: CreateArticleDto })
  @ValidateNested()
  @Type(() => CreateArticleDto)
  article: CreateArticleDto;
}