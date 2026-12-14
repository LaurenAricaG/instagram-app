import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

/**
 * DTO de inicio de sesión: acepta username o correo en `identifier`, igual que Instagram.
 */
export class LoginDto {
  @ApiProperty({
    example: 'lauren_dev',
    description: 'Nombre de usuario o correo electrónico',
  })
  @IsString()
  @MinLength(3, {
    message: 'Ingresa tu nombre de usuario o correo electrónico',
  })
  identifier!: string;

  @ApiProperty({ example: 'secreto123' })
  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password!: string;
}
