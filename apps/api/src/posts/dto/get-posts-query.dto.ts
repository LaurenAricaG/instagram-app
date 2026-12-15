import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Query DTO para paginación por cursor (?cursor=...&limit=10&username=...).
 * @Type(() => Number) convierte el query param string a número antes de validar @IsInt/@Max.
 */
export class GetPostsQueryDto {
  @ApiPropertyOptional({ description: 'ID del último post recibido para cargar la siguiente página' })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit debe ser un número entero' })
  @Min(1, { message: 'limit debe ser al menos 1' })
  @Max(30, { message: 'limit no puede ser mayor a 30' })
  limit?: number;

  @ApiPropertyOptional({ description: 'Filtrar publicaciones por username' })
  @IsOptional()
  @IsString()
  username?: string;
}
