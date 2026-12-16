import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PUBLIC_USER_SELECT } from '../users/users.service';
import { NotificationsGateway } from './notifications.gateway';

export const NOTIFICATION_SELECT = {
  id: true,
  type: true,
  message: true,
  read: true,
  createdAt: true,
  postId: true,
  actor: {
    select: PUBLIC_USER_SELECT,
  },
  post: {
    select: {
      id: true,
      imageUrl: true,
    },
  },
} satisfies Prisma.NotificationSelect;

export type EnrichedNotification = Prisma.NotificationGetPayload<{
  select: typeof NOTIFICATION_SELECT;
}>;

export interface NotifyInput {
  type: NotificationType;
  recipientId: string;
  actorId: string;
  postId?: string;
  message?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: NotificationsGateway,
  ) {}

  async notify(input: NotifyInput): Promise<EnrichedNotification | null> {
    if (input.recipientId === input.actorId) {
      return null;
    }

    const created = await this.prisma.notification.create({
      data: {
        type: input.type,
        recipientId: input.recipientId,
        actorId: input.actorId,
        postId: input.postId ?? null,
        message: input.message ?? null,
      },
      select: NOTIFICATION_SELECT,
    });

    this.gateway.emitToUser(input.recipientId, created);
    return created;
  }

  emitFollowersUpdate(recipientId: string, followersCount: number): void {
    this.gateway.emitEventToUser(recipientId, 'profile:followers-updated', {
      userId: recipientId,
      followersCount,
    });
  }

  findForUser(userId: string): Promise<EnrichedNotification[]> {
    return this.prisma.notification.findMany({
      where: { recipientId: userId },
      orderBy: { createdAt: 'desc' },
      take: 40,
      select: NOTIFICATION_SELECT,
    });
  }

  async getUnreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.prisma.notification.count({
      where: { recipientId: userId, read: false },
    });
    return { count };
  }

  async markRead(
    id: string,
    userId: string,
  ): Promise<EnrichedNotification> {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
      select: { id: true, recipientId: true },
    });

    if (!notification) {
      throw new NotFoundException(`No se encontró la notificación "${id}"`);
    }

    if (notification.recipientId !== userId) {
      throw new ForbiddenException(
        'No puedes modificar notificaciones de otro usuario',
      );
    }

    return this.prisma.notification.update({
      where: { id },
      data: { read: true },
      select: NOTIFICATION_SELECT,
    });
  }

  async markAllRead(userId: string): Promise<{ updated: number }> {
    const result = await this.prisma.notification.updateMany({
      where: { recipientId: userId, read: false },
      data: { read: true },
    });
    return { updated: result.count };
  }
}
