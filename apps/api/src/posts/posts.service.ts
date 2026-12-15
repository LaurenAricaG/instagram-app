import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { unlink } from 'fs/promises';
import { join, resolve } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { PUBLIC_USER_SELECT, PublicUser } from '../users/users.service';
import { CreatePostDto } from './dto/create-post.dto';
import { GetPostsQueryDto } from './dto/get-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';

export interface EnrichedPost {
  id: string;
  caption: string | null;
  imageUrl: string;
  location: string | null;
  createdAt: Date;
  updatedAt: Date;
  author: PublicUser;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
}

export interface PaginatedPostsResult {
  items: EnrichedPost[];
  nextCursor: string | null;
  hasMore: boolean;
}

interface RawPostRow {
  id: string;
  caption: string | null;
  imageUrl: string;
  location: string | null;
  createdAt: Date;
  updatedAt: Date;
  author: PublicUser;
  _count: {
    likes: number;
    comments: number;
  };
  likes?: { id: string }[];
  bookmarks?: { id: string }[];
}

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Paginación por cursor (estándar en feeds infinitos tipo Instagram):
   * Pedimos `limit + 1` filas; si viene una fila extra, sabemos que hay más páginas.
   */
  async findAll(
    query: GetPostsQueryDto,
    currentUserId?: string,
  ): Promise<PaginatedPostsResult> {
    const limit = query.limit ?? 10;
    const username = query.username?.trim().toLowerCase();
    const search = query.search?.trim();

    if (query.feed === 'following' && !currentUserId) {
      return { items: [], nextCursor: null, hasMore: false };
    }

    const conditions: Prisma.PostWhereInput[] = [];

    if (username) {
      conditions.push({ author: { username } });
    } else if (query.feed === 'following' && currentUserId) {
      // Incluye tus propias publicaciones y las de cuentas que sigues
      conditions.push({
        author: {
          OR: [
            { id: currentUserId },
            { followers: { some: { followerId: currentUserId } } },
          ],
        },
      });
    }

    if (search) {
      conditions.push({
        OR: [
          { caption: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
          { author: { username: { contains: search, mode: 'insensitive' } } },
        ],
      });
    }

    const where: Prisma.PostWhereInput | undefined =
      conditions.length > 0 ? { AND: conditions } : undefined;

    const rows = (await this.prisma.post.findMany({
      where,
      take: limit + 1,
      ...(query.cursor
        ? {
            cursor: { id: query.cursor },
            skip: 1,
          }
        : {}),
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: this.buildPostSelect(currentUserId),
    })) as RawPostRow[];

    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;
    const items = sliced.map((row) => this.toEnrichedPost(row));
    const nextCursor = hasMore ? items[items.length - 1]?.id ?? null : null;

    return { items, nextCursor, hasMore };
  }

  async findSaved(currentUserId: string): Promise<EnrichedPost[]> {
    const bookmarks = await this.prisma.bookmark.findMany({
      where: { userId: currentUserId },
      orderBy: { createdAt: 'desc' },
      select: {
        post: {
          select: this.buildPostSelect(currentUserId),
        },
      },
    });

    return bookmarks.map((entry) =>
      this.toEnrichedPost(entry.post as RawPostRow),
    );
  }

  async findOne(id: string, currentUserId?: string): Promise<EnrichedPost> {
    const post = (await this.prisma.post.findUnique({
      where: { id },
      select: this.buildPostSelect(currentUserId),
    })) as RawPostRow | null;

    if (!post) {
      throw new NotFoundException(`No se encontró la publicación "${id}"`);
    }

    return this.toEnrichedPost(post);
  }

  async create(
    authorId: string,
    imageUrl: string,
    dto: CreatePostDto,
  ): Promise<EnrichedPost> {
    const post = (await this.prisma.post.create({
      data: {
        authorId,
        imageUrl,
        caption: dto.caption?.trim() || null,
        location: dto.location?.trim() || null,
      },
      select: this.buildPostSelect(authorId),
    })) as RawPostRow;

    return this.toEnrichedPost(post);
  }

  async update(
    id: string,
    currentUserId: string,
    dto: UpdatePostDto,
  ): Promise<EnrichedPost> {
    await this.ensureOwnership(id, currentUserId);

    const data: Prisma.PostUpdateInput = {};
    if (dto.caption !== undefined) {
      data.caption = dto.caption.trim() || null;
    }
    if (dto.location !== undefined) {
      data.location = dto.location.trim() || null;
    }

    const updated = (await this.prisma.post.update({
      where: { id },
      data,
      select: this.buildPostSelect(currentUserId),
    })) as RawPostRow;

    return this.toEnrichedPost(updated);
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

  private buildPostSelect(currentUserId?: string) {
    return {
      id: true,
      caption: true,
      imageUrl: true,
      location: true,
      createdAt: true,
      updatedAt: true,
      author: {
        select: PUBLIC_USER_SELECT,
      },
      _count: {
        select: {
          likes: true,
          comments: true,
        },
      },
      ...(currentUserId
        ? {
            likes: {
              where: { userId: currentUserId },
              select: { id: true },
              take: 1,
            },
            bookmarks: {
              where: { userId: currentUserId },
              select: { id: true },
              take: 1,
            },
          }
        : {}),
    } satisfies Prisma.PostSelect;
  }

  private toEnrichedPost(row: RawPostRow): EnrichedPost {
    return {
      id: row.id,
      caption: row.caption,
      imageUrl: row.imageUrl,
      location: row.location,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      author: row.author,
      likesCount: row._count.likes,
      commentsCount: row._count.comments,
      likedByMe: (row.likes?.length ?? 0) > 0,
      bookmarkedByMe: (row.bookmarks?.length ?? 0) > 0,
    };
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
