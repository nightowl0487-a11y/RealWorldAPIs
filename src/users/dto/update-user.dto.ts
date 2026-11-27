import { IsEmail, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'new@example.com' })
  @IsOptional() @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'new_username' })
  @IsOptional() @IsString()
  username?: string;

  @ApiPropertyOptional({ example: 'I like to skateboard' })
  @IsOptional() @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: 'https://image.jpg' })
  @IsOptional() @IsString()
  image?: string;

  @ApiPropertyOptional({ example: 'newpassword123' })
  @IsOptional() @MinLength(8)
  password?: string;
}

export class UpdateUserRequestDto {
  @ApiPropertyOptional({ type: UpdateUserDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateUserDto)
  user: UpdateUserDto;
}