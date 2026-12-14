import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { PUBLIC_USER_SELECT, PublicUser } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const username = dto.username.trim().toLowerCase();
    const email = dto.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(dto.password, 10);

    let user: PublicUser;
    try {
      user = await this.prisma.user.create({
        data: {
          username,
          email,
          fullName: dto.fullName.trim(),
          passwordHash,
        },
        select: PUBLIC_USER_SELECT,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'El username o el correo ya están registrados',
        );
      }
      throw error;
    }

    const accessToken = await this.signToken(user);
    return { accessToken, user };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const identifier = dto.identifier.trim().toLowerCase();

    const userWithHash = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
      },
      select: {
        ...PUBLIC_USER_SELECT,
        passwordHash: true,
      },
    });

    if (!userWithHash) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!userWithHash.passwordHash) {
      throw new UnauthorizedException(
        'Esta cuenta fue creada sin contraseña en Fase 1. Registra una cuenta nueva.',
      );
    }

    const validPassword = await bcrypt.compare(
      dto.password,
      userWithHash.passwordHash,
    );

    if (!validPassword) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Extraemos passwordHash antes de devolver el usuario público
    const { passwordHash: _ignored, ...user } = userWithHash;
    const accessToken = await this.signToken(user);

    return { accessToken, user };
  }

  private signToken(user: PublicUser): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
    };
    return this.jwtService.signAsync(payload);
  }
}
