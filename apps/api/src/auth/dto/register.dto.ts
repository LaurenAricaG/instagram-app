import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * DTO de registro: valida los datos de entrada antes de crear el usuario
 * y encriptar su contraseña con bcryptjs.
 */
export class RegisterDto {
  @ApiProperty({ example: 'lauren_dev' })
  @IsString()
  @MinLength(3, { message: 'El username debe tener al menos 3 caracteres' })
  @MaxLength(30, { message: 'El username no puede superar los 30 caracteres' })
  @Matches(/^[a-zA-Z0-9._]+$/, {
    message:
      'El username solo puede tener letras, números, puntos y guiones bajos',
  })
  username!: string;

  @ApiProperty({ example: 'lauren@ejemplo.com' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido' })
  email!: string;

  @ApiProperty({ example: 'Lauren Arica' })
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  @MaxLength(60, { message: 'El nombre no puede superar los 60 caracteres' })
  fullName!: string;

  @ApiProperty({
    example: 'secreto123',
    minLength: 6,
    maxLength: 72,
    description: 'Contraseña entre 6 y 72 caracteres (límite estándar de bcrypt)',
  })
  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @MaxLength(72, {
    message: 'La contraseña no puede superar los 72 caracteres',
  })
  password!: string;
}
