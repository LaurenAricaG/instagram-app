import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { unlink } from 'fs/promises';
import { join, resolve } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { PUBLIC_USER_SELECT } from '../users/users.service';
import { CreatePostDto } from './dto/create-post.dto';
import { GetPostsQueryDto } from './dto/get-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';

export const POST_WITH_AUTHOR_SELECT = {
  id: true,
  caption: true,
  imageUrl: true,
  location: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: PUBLIC_USER_SELECT,
  },
} satisfies Prisma.PostSelect;

export type PostWithAuthor = Prisma.PostGetPayload<{
  select: typeof POST_WITH_AUTHOR_SELECT;
}>;

export interface PaginatedPostsResult {
  items: PostWithAuthor[];
  nextCursor: string | null;
  hasMore: boolean;
}

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Paginación por cursor (estándar en feeds infinitos tipo Instagram):
   * Pedimos `limit + 1` filas; si viene una fila extra, sabemos que hay más páginas.
   */
  async findAll(query: GetPostsQueryDto): Promise<PaginatedPostsResult> {
    const limit = query.limit ?? 10;
    const username = query.username?.trim().toLowerCase();

    const rows = await this.prisma.post.findMany({
      where: username
        ? {
            author: {
              username,
            },
          }
        : undefined,
      take: limit + 1,
      ...(query.cursor
        ? {
            cursor: { id: query.cursor },
            skip: 1,
          }
        : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: POST_WITH_AUTHOR_SELECT,
    });

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? items[items.length - 1]?.id ?? null : null;

    return { items, nextCursor, hasMore };
  }

  async findOne(id: string): Promise<PostWithAuthor> {
    const post = await this.prisma.post.findUnique({
      where: { id },
      select: POST_WITH_AUTHOR_SELECT,
    });

    if (!post) {
      throw new NotFoundException(`No se encontró la publicación "${id}"`);
    }

    return post;
  }

  async create(
    authorId: string,
    imageUrl: string,
    dto: CreatePostDto,
  ): Promise<PostWithAuthor> {
    return this.prisma.post.create({
      data: {
        authorId,
        imageUrl,
        caption: dto.caption?.trim() || null,
        location: dto.location?.trim() || null,
      },
      select: POST_WITH_AUTHOR_SELECT,
    });
  }

  async update(
    id: string,
    currentUserId: string,
    dto: UpdatePostDto,
  ): Promise<PostWithAuthor> {
    await this.ensureOwnership(id, currentUserId);

    const data: Prisma.PostUpdateInput = {};
    if (dto.caption !== undefined) {
      data.caption = dto.caption.trim() || null;
    }
    if (dto.location !== undefined) {
      data.location = dto.location.trim() || null;
    }

    return this.prisma.post.update({
      where: { id },
      data,
      select: POST_WITH_AUTHOR_SELECT,
    });
  }

  async remove(
    id: string,
    currentUserId: string,
  ): Promise<{ deleted: true; id: string }> {
    const post = await this.ensureOwnership(id, currentUserId);

    await this.prisma.post.delete({
      where: { id },
    });

    await this.removeLocalUpload(post.imageUrl);

    return { deleted: true, id };
  }

  private async ensureOwnership(postId: string, currentUserId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, authorId: true, imageUrl: true },
    });

    if (!post) {
      throw new NotFoundException(`No se encontró la publicación "${postId}"`);
    }

    if (post.authorId !== currentUserId) {
      throw new ForbiddenException(
        'Solo puedes editar o eliminar tus propias publicaciones',
      );
    }

    return post;
  }

  private async removeLocalUpload(imageUrl: string): Promise<void> {
    if (!imageUrl.startsWith('/uploads/')) return;

    const uploadsRoot = resolve(process.cwd(), 'uploads');
    const relativePath = imageUrl.replace(/^\/uploads\//, '');
    const targetPath = resolve(join(uploadsRoot, relativePath));

    if (!targetPath.startsWith(uploadsRoot)) return;

    try {
      await unlink(targetPath);
    } catch {
      // Si el archivo ya no existe en disco, no bloqueamos el borrado en BD
    }
  }
}
