import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * Selección de campos públicos: nunca exponemos passwordHash en respuestas HTTP.
 */
export const PUBLIC_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  fullName: true,
  bio: true,
  avatarUrl: true,
  website: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      posts: true,
    },
  },
} satisfies Prisma.UserSelect;

export type PublicUser = Prisma.UserGetPayload<{
  select: typeof PUBLIC_USER_SELECT;
}>;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(search?: string): Promise<PublicUser[]> {
    const query = search?.trim();

    return this.prisma.user.findMany({
      where: query
        ? {
            OR: [
              { username: { contains: query, mode: 'insensitive' } },
              { fullName: { contains: query, mode: 'insensitive' } },
            ],
          }
        : undefined,
      select: PUBLIC_USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUsername(username: string): Promise<PublicUser> {
    const normalized = username.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { username: normalized },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      throw new NotFoundException(
        `No se encontró el usuario @${normalized}`,
      );
    }

    return user;
  }

  async findById(id: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: PUBLIC_USER_SELECT,
    });

    if (!user) {
      throw new NotFoundException(`No se encontró el usuario con id "${id}"`);
    }

    return user;
  }

  async create(dto: CreateUserDto): Promise<PublicUser> {
    const username = dto.username.trim().toLowerCase();
    const email = dto.email.trim().toLowerCase();

    try {
      return await this.prisma.user.create({
        data: {
          username,
          email,
          fullName: dto.fullName.trim(),
          bio: dto.bio?.trim() || null,
          avatarUrl: dto.avatarUrl?.trim() || null,
          website: dto.website?.trim() || null,
        },
        select: PUBLIC_USER_SELECT,
      });
    } catch (error) {
      this.handlePrismaUniqueError(error);
      throw error;
    }
  }

  async update(id: string, dto: UpdateUserDto): Promise<PublicUser> {
    await this.findById(id);

    const data: Prisma.UserUpdateInput = {};

    if (dto.username !== undefined) {
      data.username = dto.username.trim().toLowerCase();
    }
    if (dto.email !== undefined) {
      data.email = dto.email.trim().toLowerCase();
    }
    if (dto.fullName !== undefined) {
      data.fullName = dto.fullName.trim();
    }
    if (dto.bio !== undefined) {
      data.bio = dto.bio.trim() || null;
    }
    if (dto.avatarUrl !== undefined) {
      data.avatarUrl = dto.avatarUrl.trim() || null;
    }
    if (dto.website !== undefined) {
      data.website = dto.website.trim() || null;
    }

    try {
      return await this.prisma.user.update({
        where: { id },
        data,
        select: PUBLIC_USER_SELECT,
      });
    } catch (error) {
      this.handlePrismaUniqueError(error);
      throw error;
    }
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    await this.findById(id);

    await this.prisma.user.delete({
      where: { id },
    });

    return { deleted: true, id };
  }

  private handlePrismaUniqueError(error: unknown): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'El username o el correo ya están registrados',
      );
    }
  }
}
