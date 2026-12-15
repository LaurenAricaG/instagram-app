import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { PostsService } from './posts.service';

describe('PostsService', () => {
  let service: PostsService;
  let prisma: {
    post: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      post: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get(PostsService);
  });

  it('findAll calcula hasMore=true y nextCursor cuando Prisma devuelve limit + 1 filas', async () => {
    const makeRow = (id: string) => ({
      id,
      caption: `Post ${id}`,
      imageUrl: `/uploads/posts/${id}.jpg`,
      location: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      author: { id: 'u1', username: 'lauren' },
      _count: { likes: 2, comments: 1 },
      likes: [{ id: 'l1' }],
      bookmarks: [],
    });

    prisma.post.findMany.mockResolvedValue([
      makeRow('p1'),
      makeRow('p2'),
      makeRow('p3'),
    ]);

    const page = await service.findAll({ limit: 2 }, 'u1');

    expect(page.items).toHaveLength(2);
    expect(page.hasMore).toBe(true);
    expect(page.nextCursor).toBe('p2');
    expect(page.items[0].likedByMe).toBe(true);
    expect(page.items[0].likesCount).toBe(2);
  });

  it('update lanza ForbiddenException si otro usuario intenta editar la publicación', async () => {
    prisma.post.findUnique.mockResolvedValue({
      id: 'p1',
      authorId: 'owner-1',
      imageUrl: '/uploads/posts/p1.jpg',
    });

    await expect(
      service.update('p1', 'other-user', { caption: 'Hack' }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.post.update).not.toHaveBeenCalled();
  });
});
