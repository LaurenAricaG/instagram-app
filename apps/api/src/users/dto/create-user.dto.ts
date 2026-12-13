import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * DTO (Data Transfer Object) para crear un usuario.
 * class-validator valida automáticamente el cuerpo de la petición antes
 * de que llegue al controlador gracias al ValidationPipe global en main.ts.
 */
export class CreateUserDto {
  @ApiProperty({
    example: 'lauren_dev',
    description: 'Nombre de usuario único (letras, números, puntos y guiones bajos)',
  })
  @IsString()
  @MinLength(3, { message: 'El username debe tener al menos 3 caracteres' })
  @MaxLength(30, { message: 'El username no puede superar los 30 caracteres' })
  @Matches(/^[a-zA-Z0-9._]+$/, {
    message:
      'El username solo puede tener letras, números, puntos y guiones bajos',
  })
  username!: string;

  @ApiProperty({
    example: 'lauren@ejemplo.com',
    description: 'Correo electrónico único',
  })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido' })
  email!: string;

  @ApiProperty({
    example: 'Lauren Arica',
    description: 'Nombre completo visible en el perfil',
  })
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(60, { message: 'El nombre no puede superar los 60 caracteres' })
  fullName!: string;

  @ApiPropertyOptional({
    example: 'Aprendiendo NestJS + Next.js 🚀',
    maxLength: 150,
  })
  @IsOptional()
  @IsString()
  @MaxLength(150, { message: 'La biografía no puede superar los 150 caracteres' })
  bio?: string;

  @ApiPropertyOptional({
    example: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde',
  })
  @IsOptional()
  @IsUrl({}, { message: 'avatarUrl debe ser una URL válida' })
  avatarUrl?: string;

  @ApiPropertyOptional({
    example: 'https://github.com/LaurenAricaG',
  })
  @IsOptional()
  @IsUrl({}, { message: 'website debe ser una URL válida' })
  website?: string;
}
