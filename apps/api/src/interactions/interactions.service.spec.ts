import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { NotificationType } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { InteractionsService } from './interactions.service';

describe('InteractionsService', () => {
  let service: InteractionsService;
  let prisma: {
    post: { findUnique: jest.Mock };
    like: {
      findUnique: jest.Mock;
      create: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
    comment: {
      findUnique: jest.Mock;
      delete: jest.Mock;
    };
  };
  let notificationsService: { notify: jest.Mock };

  beforeEach(async () => {
    prisma = {
      post: { findUnique: jest.fn() },
      like: {
        findUnique: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      comment: {
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
    };
    notificationsService = {
      notify: jest.fn().mockResolvedValue(null),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InteractionsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notificationsService },
      ],
    }).compile();

    service = module.get(InteractionsService);
  });

  it('toggleLike crea el like y notifica al autor cuando aún no existía', async () => {
    prisma.post.findUnique.mockResolvedValue({ id: 'p1', authorId: 'author-1' });
    prisma.like.findUnique.mockResolvedValue(null);
    prisma.like.count.mockResolvedValue(1);

    const res = await service.toggleLike('p1', 'actor-2');

    expect(prisma.like.create).toHaveBeenCalledWith({
      data: { userId: 'actor-2', postId: 'p1' },
    });
    expect(notificationsService.notify).toHaveBeenCalledWith({
      type: NotificationType.LIKE,
      recipientId: 'author-1',
      actorId: 'actor-2',
      postId: 'p1',
    });
    expect(res).toEqual({ liked: true, likesCount: 1 });
  });

  it('toggleLike elimina el like cuando ya existía sin enviar notificación', async () => {
    prisma.post.findUnique.mockResolvedValue({ id: 'p1', authorId: 'author-1' });
    prisma.like.findUnique.mockResolvedValue({ id: 'like-1' });
    prisma.like.count.mockResolvedValue(0);

    const res = await service.toggleLike('p1', 'actor-2');

    expect(prisma.like.delete).toHaveBeenCalled();
    expect(notificationsService.notify).not.toHaveBeenCalled();
    expect(res).toEqual({ liked: false, likesCount: 0 });
  });

  it('removeComment rechaza con ForbiddenException a terceros y permite al autor del post', async () => {
    prisma.comment.findUnique.mockResolvedValue({
      id: 'c1',
      authorId: 'comment-author',
      postId: 'p1',
      post: { authorId: 'post-author' },
    });

    await expect(service.removeComment('c1', 'stranger')).rejects.toThrow(
      ForbiddenException,
    );

    const deleted = await service.removeComment('c1', 'post-author');
    expect(prisma.comment.delete).toHaveBeenCalledWith({ where: { id: 'c1' } });
    expect(deleted).toEqual({ deleted: true, id: 'c1', postId: 'p1' });
  });
});
