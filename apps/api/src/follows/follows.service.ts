import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  EnrichedUser,
  PUBLIC_USER_SELECT,
  UsersService,
} from '../users/users.service';

@Injectable()
export class FollowsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async toggleFollow(
    targetUsername: string,
    followerId: string,
  ): Promise<{ following: boolean; followersCount: number }> {
    const target = await this.findTargetUserByUsername(targetUsername);

    if (target.id === followerId) {
      throw new BadRequestException('No puedes seguirte a ti mismo');
    }

    const existing = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId: target.id,
        },
      },
      select: { id: true },
    });

    let following: boolean;
    if (existing) {
      await this.prisma.follow.delete({
        where: {
          followerId_followingId: {
            followerId,
            followingId: target.id,
          },
        },
      });
      following = false;
    } else {
      await this.prisma.follow.create({
        data: {
          followerId,
          followingId: target.id,
        },
      });
      following = true;
      await this.notificationsService.notify({
        type: NotificationType.FOLLOW,
        recipientId: target.id,
        actorId: followerId,
      });
    }

    const followersCount = await this.prisma.follow.count({
      where: { followingId: target.id },
    });

    this.notificationsService.emitFollowersUpdate(target.id, followersCount);

    return { following, followersCount };
  }

  async getFollowers(
    username: string,
    currentUserId?: string,
  ): Promise<EnrichedUser[]> {
    const target = await this.findTargetUserByUsername(username);

    const rows = await this.prisma.follow.findMany({
      where: { followingId: target.id },
      orderBy: { createdAt: 'desc' },
      select: {
        follower: {
          select: PUBLIC_USER_SELECT,
        },
      },
    });

    return this.usersService.attachIsFollowing(
      rows.map((row) => row.follower),
      currentUserId,
    );
  }

  async getFollowing(
    username: string,
    currentUserId?: string,
  ): Promise<EnrichedUser[]> {
    const target = await this.findTargetUserByUsername(username);

    const rows = await this.prisma.follow.findMany({
      where: { followerId: target.id },
      orderBy: { createdAt: 'desc' },
      select: {
        following: {
          select: PUBLIC_USER_SELECT,
        },
      },
    });

    return this.usersService.attachIsFollowing(
      rows.map((row) => row.following),
      currentUserId,
    );
  }

  private async findTargetUserByUsername(username: string) {
    const normalized = username.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { username: normalized },
      select: { id: true, username: true },
    });

    if (!user) {
      throw new NotFoundException(`No se encontró el usuario @${normalized}`);
    }

    return user;
  }
}
