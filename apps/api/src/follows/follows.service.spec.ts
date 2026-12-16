import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { FollowsService } from './follows.service';

describe('FollowsService', () => {
  let service: FollowsService;
  let prisma: {
    user: { findUnique: jest.Mock };
    follow: {
      findUnique: jest.Mock;
      create: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
  };
  let notificationsService: {
    notify: jest.Mock;
    emitFollowersUpdate: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      user: { findUnique: jest.fn() },
      follow: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };
    notificationsService = {
      notify: jest.fn().mockResolvedValue(null),
      emitFollowersUpdate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FollowsService,
        { provide: PrismaService, useValue: prisma },
        { provide: UsersService, useValue: { attachIsFollowing: jest.fn() } },
        { provide: NotificationsService, useValue: notificationsService },
      ],
    }).compile();

    service = module.get(FollowsService);
  });

  it('toggleFollow lanza BadRequestException cuando intentas seguirte a ti mismo', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', username: 'lauren' });

    await expect(service.toggleFollow('lauren', 'u1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('toggleFollow crea seguimiento y dispara notificación FOLLOW', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u2', username: 'ana' });
    prisma.follow.findUnique.mockResolvedValue(null);
    prisma.follow.count.mockResolvedValue(4);

    const res = await service.toggleFollow('ana', 'u1');

    expect(prisma.follow.create).toHaveBeenCalledWith({
      data: { followerId: 'u1', followingId: 'u2' },
    });
    expect(notificationsService.notify).toHaveBeenCalledWith({
      type: NotificationType.FOLLOW,
      recipientId: 'u2',
      actorId: 'u1',
    });
    expect(notificationsService.emitFollowersUpdate).toHaveBeenCalledWith(
      'u2',
      4,
    );
    expect(res).toEqual({ following: true, followersCount: 4 });
  });
});
