import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * DTO para crear una publicación. La imagen llega aparte en `multipart/form-data`
 * interceptada por FileInterceptor('image').
 */
export class CreatePostDto {
  @ApiPropertyOptional({
    example: 'Atardecer probando NestJS + Next.js ✨',
    maxLength: 2200,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2200, {
    message: 'El pie de foto no puede superar los 2200 caracteres',
  })
  caption?: string;

  @ApiPropertyOptional({
    example: 'Lima, Perú',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100, {
    message: 'La ubicación no puede superar los 100 caracteres',
  })
  location?: string;
}
