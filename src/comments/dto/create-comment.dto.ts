import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ValidateNested } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'His name was my name too.' })
  @IsString()
  @IsNotEmpty()
  body: string;
}

export class CreateCommentRequestDto {
  @ApiProperty({ type: CreateCommentDto })
  @ValidateNested()
  @Type(() => CreateCommentDto)
  comment: CreateCommentDto;
}