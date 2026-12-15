import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      create: jest.Mock;
      findFirst: jest.Mock;
    };
  };
  let jwtService: { signAsync: jest.Mock };

  beforeEach(async () => {
    prisma = {
      user: {
        create: jest.fn(),
        findFirst: jest.fn(),
      },
    };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get(AuthService);
  });

  it('register encripta la contraseña con bcryptjs, normaliza username/email y devuelve JWT', async () => {
    const fakeUser = {
      id: 'user-1',
      username: 'lauren_dev',
      email: 'lauren@ejemplo.com',
      fullName: 'Lauren Arica',
      bio: null,
      avatarUrl: null,
      website: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    prisma.user.create.mockResolvedValue(fakeUser);

    const result = await service.register({
      username: '  Lauren_Dev ',
      email: 'LAUREN@Ejemplo.COM ',
      fullName: 'Lauren Arica',
      password: 'miPassword123',
    });

    const createCall = prisma.user.create.mock.calls[0][0];
    expect(createCall.data.username).toBe('lauren_dev');
    expect(createCall.data.email).toBe('lauren@ejemplo.com');
    expect(createCall.data.passwordHash).not.toBe('miPassword123');
    expect(await bcrypt.compare('miPassword123', createCall.data.passwordHash)).toBe(true);
    expect(result).toEqual({
      accessToken: 'signed-jwt-token',
      user: fakeUser,
    });
  });

  it('login lanza UnauthorizedException cuando la contraseña no coincide', async () => {
    const passwordHash = await bcrypt.hash('correcta123', 10);
    prisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      username: 'lauren_dev',
      email: 'lauren@ejemplo.com',
      fullName: 'Lauren Arica',
      passwordHash,
    });

    await expect(
      service.login({ identifier: 'lauren_dev', password: 'incorrecta' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('login devuelve accessToken y usuario público (sin passwordHash) con credenciales válidas', async () => {
    const passwordHash = await bcrypt.hash('correcta123', 10);
    prisma.user.findFirst.mockResolvedValue({
      id: 'user-1',
      username: 'lauren_dev',
      email: 'lauren@ejemplo.com',
      fullName: 'Lauren Arica',
      bio: null,
      avatarUrl: null,
      website: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      passwordHash,
    });

    const result = await service.login({
      identifier: 'LAUREN_DEV',
      password: 'correcta123',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.username).toBe('lauren_dev');
    expect('passwordHash' in result.user).toBe(false);
  });
});
