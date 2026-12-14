import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { PublicUser } from '../../users/users.service';

/**
 * Decorador personalizado de parámetro para extraer `request.user`
 * directamente en los controladores protegidos por JwtAuthGuard:
 * ejemplo -> `me(@CurrentUser() user: PublicUser)`
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): PublicUser => {
    const request = ctx.switchToHttp().getRequest<{ user: PublicUser }>();
    return request.user;
  },
);
