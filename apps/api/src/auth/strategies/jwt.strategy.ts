import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PublicUser, UsersService } from '../../users/users.service';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

/**
 * PassportStrategy valida automáticamente la firma y expiración del JWT
 * que llega en el header `Authorization: Bearer <token>`.
 * Lo que devuelve `validate()` se adjunta a `request.user`.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'JWT_SECRET',
        'dev-instagram-jwt-secret-cambia-en-produccion-2026',
      ),
    });
  }

  async validate(payload: JwtPayload): Promise<PublicUser> {
    try {
      return await this.usersService.findById(payload.sub);
    } catch {
      throw new UnauthorizedException('Sesión inválida o usuario eliminado');
    }
  }
}
