import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PublicUser } from '../users/users.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import {
  CommentWithAuthor,
  InteractionsService,
} from './interactions.service';

@ApiTags('Interactions')
@Controller()
export class InteractionsController {
  constructor(private readonly interactionsService: InteractionsService) {}

  @Post('posts/:postId/like')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Alterna Me gusta (like/unlike) en una publicación' })
  @ApiResponse({ status: 200, description: 'Estado actualizado del like.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  toggleLike(
    @Param('postId') postId: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ liked: boolean; likesCount: number }> {
    return this.interactionsService.toggleLike(postId, user.id);
  }

  @Post('posts/:postId/bookmark')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Guarda o quita de guardados una publicación' })
  @ApiResponse({ status: 200, description: 'Estado actualizado de guardado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  toggleBookmark(
    @Param('postId') postId: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ bookmarked: boolean }> {
    return this.interactionsService.toggleBookmark(postId, user.id);
  }

  @Get('posts/:postId/comments')
  @ApiOperation({ summary: 'Lista los comentarios de una publicación' })
  @ApiResponse({ status: 200, description: 'Lista de comentarios.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  findComments(
    @Param('postId') postId: string,
  ): Promise<CommentWithAuthor[]> {
    return this.interactionsService.findComments(postId);
  }

  @Post('posts/:postId/comments')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Agrega un comentario a una publicación' })
  @ApiResponse({ status: 201, description: 'Comentario creado.' })
  @ApiResponse({ status: 400, description: 'Contenido inválido o vacío.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  createComment(
    @Param('postId') postId: string,
    @CurrentUser() user: PublicUser,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentWithAuthor> {
    return this.interactionsService.createComment(postId, user.id, dto);
  }

  @Delete('comments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Elimina un comentario (autor del comentario o autor del post)',
  })
  @ApiResponse({ status: 200, description: 'Comentario eliminado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 403, description: 'Sin permiso para eliminar este comentario.' })
  @ApiResponse({ status: 404, description: 'Comentario no encontrado.' })
  removeComment(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ deleted: true; id: string; postId: string }> {
    return this.interactionsService.removeComment(id, user.id);
  }
}
