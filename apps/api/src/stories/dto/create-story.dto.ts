import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateStoryDto {
  @ApiPropertyOptional({
    example: 'Probando Stories 24h en NestJS ✨',
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200, {
    message: 'El texto de la historia no puede superar los 200 caracteres',
  })
  caption?: string;
}
