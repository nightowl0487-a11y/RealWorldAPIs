import { IsString, IsNotEmpty, IsOptional, IsArray, ValidateNested, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateArticleDto {
  @ApiProperty({ example: 'How to train your dragon' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100) // ← 1. 제목 100자 제한! 추가!
  title: string;

  @ApiProperty({ example: 'Ever wonder how?' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200) // ← 2. 설명 200자 제한! 추가!
  description: string;

  @ApiProperty({ example: 'You have to believe' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10000) // ← 3. 본문 10000자 제한! 추가!
  body: string;

  @ApiProperty({ example: ['reactjs', 'dragons'], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true }) // ← 4. 태그 배열 안의 각각이 문자열인지 검사! 추가!
  tagList?: string[];
}

export class CreateArticleRequestDto {
  @ApiProperty({ type: CreateArticleDto })
  @ValidateNested()
  @Type(() => CreateArticleDto)
  article: CreateArticleDto;
}