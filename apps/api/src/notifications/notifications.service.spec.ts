import { Test, TestingModule } from '@nestjs/testing';
import { NotificationType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let prisma: {
    notification: {
      create: jest.Mock;
      count: jest.Mock;
    };
  };
  let gateway: { emitToUser: jest.Mock };

  beforeEach(async () => {
    prisma = {
      notification: {
        create: jest.fn(),
        count: jest.fn(),
      },
    };
    gateway = {
      emitToUser: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsGateway, useValue: gateway },
      ],
    }).compile();

    service = module.get(NotificationsService);
  });

  it('notify omite notificaciones cuando actor y destinatario son la misma persona', async () => {
    const res = await service.notify({
      type: NotificationType.LIKE,
      recipientId: 'u1',
      actorId: 'u1',
      postId: 'p1',
    });

    expect(res).toBeNull();
    expect(prisma.notification.create).not.toHaveBeenCalled();
    expect(gateway.emitToUser).not.toHaveBeenCalled();
  });

  it('notify guarda la notificación en BD y emite por WebSocket al destinatario', async () => {
    const created = {
      id: 'n1',
      type: NotificationType.FOLLOW,
      message: null,
      read: false,
      createdAt: new Date(),
      postId: null,
      actor: { id: 'u2', username: 'ana' },
      post: null,
    };
    prisma.notification.create.mockResolvedValue(created);

    const res = await service.notify({
      type: NotificationType.FOLLOW,
      recipientId: 'u1',
      actorId: 'u2',
    });

    expect(prisma.notification.create).toHaveBeenCalled();
    expect(gateway.emitToUser).toHaveBeenCalledWith('u1', created);
    expect(res).toEqual(created);
  });
});
