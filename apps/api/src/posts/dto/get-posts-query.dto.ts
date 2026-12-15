import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * Query DTO para paginación por cursor, feed personalizado y búsqueda en Explorar.
 * @Type(() => Number) convierte el query param string a número antes de validar @IsInt/@Max.
 */
export class GetPostsQueryDto {
  @ApiPropertyOptional({
    description: 'ID del último post recibido para cargar la siguiente página',
  })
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

  @ApiPropertyOptional({
    enum: ['all', 'following'],
    description: 'Tipo de feed: todas las cuentas o solo cuentas seguidas',
  })
  @IsOptional()
  @IsIn(['all', 'following'], {
    message: 'feed debe ser "all" o "following"',
  })
  feed?: 'all' | 'following';

  @ApiPropertyOptional({
    description: 'Búsqueda por texto en pie de foto, ubicación o autor',
  })
  @IsOptional()
  @IsString()
  search?: string;
}
