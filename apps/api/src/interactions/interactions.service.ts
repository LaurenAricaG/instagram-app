import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PUBLIC_USER_SELECT } from '../users/users.service';
import { CreateCommentDto } from './dto/create-comment.dto';

export const COMMENT_WITH_AUTHOR_SELECT = {
  id: true,
  content: true,
  postId: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: PUBLIC_USER_SELECT,
  },
} satisfies Prisma.CommentSelect;

export type CommentWithAuthor = Prisma.CommentGetPayload<{
  select: typeof COMMENT_WITH_AUTHOR_SELECT;
}>;

@Injectable()
export class InteractionsService {
  constructor(private readonly prisma: PrismaService) {}

  async toggleLike(
    postId: string,
    userId: string,
  ): Promise<{ liked: boolean; likesCount: number }> {
    await this.ensurePostExists(postId);

    const existing = await this.prisma.like.findUnique({
      where: { userId_postId: { userId, postId } },
      select: { id: true },
    });

    let liked: boolean;
    if (existing) {
      await this.prisma.like.delete({
        where: { userId_postId: { userId, postId } },
      });
      liked = false;
    } else {
      await this.prisma.like.create({
        data: { userId, postId },
      });
      liked = true;
    }

    const likesCount = await this.prisma.like.count({ where: { postId } });
    return { liked, likesCount };
  }

  async toggleBookmark(
    postId: string,
    userId: string,
  ): Promise<{ bookmarked: boolean }> {
    await this.ensurePostExists(postId);

    const existing = await this.prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } },
      select: { id: true },
    });

    if (existing) {
      await this.prisma.bookmark.delete({
        where: { userId_postId: { userId, postId } },
      });
      return { bookmarked: false };
    }

    await this.prisma.bookmark.create({
      data: { userId, postId },
    });
    return { bookmarked: true };
  }

  async findComments(postId: string): Promise<CommentWithAuthor[]> {
    await this.ensurePostExists(postId);

    return this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      select: COMMENT_WITH_AUTHOR_SELECT,
    });
  }

  async createComment(
    postId: string,
    authorId: string,
    dto: CreateCommentDto,
  ): Promise<CommentWithAuthor> {
    await this.ensurePostExists(postId);

    const trimmed = dto.content.trim();
    if (!trimmed) {
      throw new BadRequestException('El comentario no puede estar vacío');
    }

    return this.prisma.comment.create({
      data: {
        postId,
        authorId,
        content: trimmed,
      },
      select: COMMENT_WITH_AUTHOR_SELECT,
    });
  }

  async removeComment(
    commentId: string,
    currentUserId: string,
  ): Promise<{ deleted: true; id: string; postId: string }> {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        authorId: true,
        postId: true,
        post: {
          select: { authorId: true },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException(`No se encontró el comentario "${commentId}"`);
    }

    const canDelete =
      comment.authorId === currentUserId ||
      comment.post.authorId === currentUserId;

    if (!canDelete) {
      throw new ForbiddenException(
        'Solo puedes eliminar tus propios comentarios o los de tus publicaciones',
      );
    }

    await this.prisma.comment.delete({ where: { id: commentId } });
    return { deleted: true, id: commentId, postId: comment.postId };
  }

  private async ensurePostExists(postId: string): Promise<void> {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      throw new NotFoundException(`No se encontró la publicación "${postId}"`);
    }
  }
}
