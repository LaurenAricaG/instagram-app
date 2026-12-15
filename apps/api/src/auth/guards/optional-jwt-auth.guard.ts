import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PublicUser } from '../../users/users.service';

/**
 * Guard opcional para rutas públicas (como el Feed GET /api/posts):
 * Si llega un Bearer JWT válido, adjunta el usuario en `request.user`
 * (para saber `likedByMe` y `bookmarkedByMe`); si no hay token o es inválido,
 * devuelve `null` sin bloquear a visitantes con 401.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  override handleRequest<TUser = PublicUser | null>(
    _err: unknown,
    user: TUser,
  ): TUser {
    return (user || null) as TUser;
  }
}
