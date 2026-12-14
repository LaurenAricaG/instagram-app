import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard que protege rutas privadas usando nuestra JwtStrategy ('jwt').
 * Si falta el token o es inválido/expirado, NestJS responde 401 Unauthorized.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
