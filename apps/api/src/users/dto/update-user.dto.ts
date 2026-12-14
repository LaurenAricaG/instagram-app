import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';

/**
 * PartialType toma todas las propiedades y validaciones de CreateUserDto
 * y las vuelve opcionales para PATCH /api/users/:id.
 * Lo importamos desde @nestjs/swagger (en lugar de @nestjs/mapped-types)
 * para que Swagger también genere la documentación correcta automáticamente.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
