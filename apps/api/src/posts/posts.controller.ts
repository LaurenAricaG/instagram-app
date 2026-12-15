import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { PublicUser } from '../users/users.service';
import { CreatePostDto } from './dto/create-post.dto';
import { GetPostsQueryDto } from './dto/get-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import {
  EnrichedPost,
  PaginatedPostsResult,
  PostsService,
} from './posts.service';
import { POST_UPLOAD_OPTIONS } from './posts.storage';

/**
 * Controlador de publicaciones (/api/posts).
 */
@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Lista publicaciones con paginación por cursor y estado likedByMe/bookmarkedByMe si hay sesión',
  })
  @ApiResponse({ status: 200, description: 'Lista paginada de publicaciones.' })
  findAll(
    @Query() query: GetPostsQueryDto,
    @CurrentUser() user: PublicUser | null,
  ): Promise<PaginatedPostsResult> {
    return this.postsService.findAll(query, user?.id);
  }

  // IMPORTANTE: esta ruta fija debe ir ANTES de @Get(':id') para que 'saved' no se tome como un :id
  @Get('saved')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lista las publicaciones guardadas (bookmarks) del usuario actual',
  })
  @ApiResponse({ status: 200, description: 'Publicaciones guardadas.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  findSaved(@CurrentUser() user: PublicUser): Promise<EnrichedPost[]> {
    return this.postsService.findSaved(user.id);
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtiene una publicación por ID' })
  @ApiResponse({ status: 200, description: 'Detalle de la publicación.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  findOne(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser | null,
  ): Promise<EnrichedPost> {
    return this.postsService.findOne(id, user?.id);
  }

  /**
   * @UseInterceptors(FileInterceptor('image', POST_UPLOAD_OPTIONS))
   * intercepta la petición multipart/form-data, procesa el campo 'image'
   * con Multer y entrega el archivo en @UploadedFile().
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: {
        image: {
          type: 'string',
          format: 'binary',
          description: 'Imagen JPG, PNG, WEBP o GIF (máx. 5 MB)',
        },
        caption: { type: 'string', maxLength: 2200 },
        location: { type: 'string', maxLength: 100 },
      },
    },
  })
  @ApiOperation({ summary: 'Sube una imagen y crea una nueva publicación' })
  @ApiResponse({ status: 201, description: 'Publicación creada.' })
  @ApiResponse({ status: 400, description: 'Imagen faltante o formato inválido.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @UseInterceptors(FileInterceptor('image', POST_UPLOAD_OPTIONS))
  create(
    @CurrentUser() user: PublicUser,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: CreatePostDto,
  ): Promise<EnrichedPost> {
    if (!file) {
      throw new BadRequestException('Debes adjuntar una imagen');
    }

    return this.postsService.create(
      user.id,
      `/uploads/posts/${file.filename}`,
      dto,
    );
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Edita el pie de foto o ubicación de tu publicación' })
  @ApiResponse({ status: 200, description: 'Publicación actualizada.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 403, description: 'No eres el autor de esta publicación.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  update(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
    @Body() dto: UpdatePostDto,
  ): Promise<EnrichedPost> {
    return this.postsService.update(id, user.id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Elimina tu propia publicación y su imagen local' })
  @ApiResponse({ status: 200, description: 'Publicación eliminada.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 403, description: 'No eres el autor de esta publicación.' })
  @ApiResponse({ status: 404, description: 'Publicación no encontrada.' })
  remove(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ deleted: true; id: string }> {
    return this.postsService.remove(id, user.id);
  }
}
