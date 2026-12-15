import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import {
  createImageUploadOptions,
  removeLocalUpload,
} from '../common/storage/image-upload.storage';
import { PrismaService } from '../prisma/prisma.service';
import { PUBLIC_USER_SELECT, PublicUser } from '../users/users.service';
import { CreateStoryDto } from './dto/create-story.dto';

export const STORY_TTL_MS = 24 * 60 * 60 * 1000;
export const STORY_UPLOAD_OPTIONS = createImageUploadOptions(
  'stories',
  'story',
);

export interface EnrichedStory {
  id: string;
  imageUrl: string;
  caption: string | null;
  createdAt: Date;
  expiresAt: Date;
  author: PublicUser;
  viewsCount: number;
  viewedByMe: boolean;
}

export interface StoryGroup {
  author: PublicUser;
  hasUnseen: boolean;
  stories: EnrichedStory[];
}

export interface StoryViewerItem {
  id: string;
  viewedAt: Date;
  viewer: PublicUser;
}

interface RawStoryRow {
  id: string;
  imageUrl: string;
  caption: string | null;
  createdAt: Date;
  expiresAt: Date;
  author: PublicUser;
  _count: {
    views: number;
  };
  views?: { id: string }[];
}

@Injectable()
export class StoriesService {
  private readonly logger = new Logger(StoriesService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lista historias activas (expiresAt > ahora) agrupadas por autor:
   * - Primero aparecen las del usuario actual (si tiene)
   * - Luego las que aún no has visto (aro degradado)
   * - Por último las ya vistas (aro gris)
   */
  async findActiveGrouped(currentUserId?: string): Promise<StoryGroup[]> {
    const now = new Date();

    const rows = (await this.prisma.story.findMany({
      where: { expiresAt: { gt: now } },
      orderBy: { createdAt: 'asc' },
      select: this.buildStorySelect(currentUserId),
    })) as RawStoryRow[];

    const groupsMap = new Map<string, StoryGroup>();

    for (const row of rows) {
      const story = this.toEnrichedStory(row);
      const existing = groupsMap.get(story.author.id);

      if (existing) {
        existing.stories.push(story);
        if (!story.viewedByMe) {
          existing.hasUnseen = true;
        }
      } else {
        groupsMap.set(story.author.id, {
          author: story.author,
          hasUnseen: !story.viewedByMe,
          stories: [story],
        });
      }
    }

    const groups = Array.from(groupsMap.values());

    groups.sort((a, b) => {
      if (currentUserId) {
        if (a.author.id === currentUserId) return -1;
        if (b.author.id === currentUserId) return 1;
      }
      if (a.hasUnseen !== b.hasUnseen) {
        return a.hasUnseen ? -1 : 1;
      }
      return 0;
    });

    return groups;
  }

  async create(
    authorId: string,
    imageUrl: string,
    dto: CreateStoryDto,
  ): Promise<EnrichedStory> {
    const expiresAt = new Date(Date.now() + STORY_TTL_MS);

    const story = (await this.prisma.story.create({
      data: {
        authorId,
        imageUrl,
        caption: dto.caption?.trim() || null,
        expiresAt,
      },
      select: this.buildStorySelect(authorId),
    })) as RawStoryRow;

    return this.toEnrichedStory(story);
  }

  /**
   * Registra la vista de forma idempotente usando upsert sobre @@unique([storyId, viewerId]).
   */
  async markViewed(
    storyId: string,
    viewerId: string,
  ): Promise<{ viewed: true; viewsCount: number }> {
    const story = await this.prisma.story.findUnique({
      where: { id: storyId },
      select: { id: true, expiresAt: true },
    });

    if (!story || story.expiresAt <= new Date()) {
      throw new NotFoundException('La historia no existe o ya expiró');
    }

    await this.prisma.storyView.upsert({
      where: {
        storyId_viewerId: { storyId, viewerId },
      },
      create: { storyId, viewerId },
      update: {},
    });

    const viewsCount = await this.prisma.storyView.count({
      where: { storyId },
    });

    return { viewed: true, viewsCount };
  }

  async getViewers(
    storyId: string,
    currentUserId: string,
  ): Promise<StoryViewerItem[]> {
    const story = await this.prisma.story.findUnique({
      where: { id: storyId },
      select: { id: true, authorId: true },
    });

    if (!story) {
      throw new NotFoundException('La historia no existe');
    }

    if (story.authorId !== currentUserId) {
      throw new ForbiddenException(
        'Solo el autor puede ver quién vio esta historia',
      );
    }

    return this.prisma.storyView.findMany({
      where: { storyId },
      orderBy: { viewedAt: 'desc' },
      select: {
        id: true,
        viewedAt: true,
        viewer: {
          select: PUBLIC_USER_SELECT,
        },
      },
    });
  }

  async remove(
    storyId: string,
    currentUserId: string,
  ): Promise<{ deleted: true; id: string }> {
    const story = await this.prisma.story.findUnique({
      where: { id: storyId },
      select: { id: true, authorId: true, imageUrl: true },
    });

    if (!story) {
      throw new NotFoundException(`No se encontró la historia "${storyId}"`);
    }

    if (story.authorId !== currentUserId) {
      throw new ForbiddenException(
        'Solo puedes eliminar tus propias historias',
      );
    }

    await this.prisma.story.delete({ where: { id: storyId } });
    await removeLocalUpload(story.imageUrl);

    return { deleted: true, id: storyId };
  }

  /**
   * @Cron ejecuta esta tarea automáticamente cada hora (requiere ScheduleModule.forRoot() en AppModule)
   * para limpiar historias expiradas de la base de datos y sus imágenes en disco.
   */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanupExpiredStories(): Promise<void> {
    const now = new Date();
    const expired = await this.prisma.story.findMany({
      where: { expiresAt: { lte: now } },
      select: { id: true, imageUrl: true },
    });

    if (expired.length === 0) return;

    await this.prisma.story.deleteMany({
      where: { id: { in: expired.map((item) => item.id) } },
    });

    await Promise.all(
      expired.map((item) => removeLocalUpload(item.imageUrl)),
    );

    this.logger.log(`Limpiadas ${expired.length} historias expiradas`);
  }

  private buildStorySelect(currentUserId?: string) {
    return {
      id: true,
      imageUrl: true,
      caption: true,
      createdAt: true,
      expiresAt: true,
      author: {
        select: PUBLIC_USER_SELECT,
      },
      _count: {
        select: { views: true },
      },
      ...(currentUserId
        ? {
            views: {
              where: { viewerId: currentUserId },
              select: { id: true },
              take: 1,
            },
          }
        : {}),
    } satisfies Prisma.StorySelect;
  }

  private toEnrichedStory(row: RawStoryRow): EnrichedStory {
    return {
      id: row.id,
      imageUrl: row.imageUrl,
      caption: row.caption,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      author: row.author,
      viewsCount: row._count.views,
      viewedByMe: (row.views?.length ?? 0) > 0,
    };
  }
}
