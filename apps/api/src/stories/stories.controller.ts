import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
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
import { CreateStoryDto } from './dto/create-story.dto';
import {
  EnrichedStory,
  StoriesService,
  StoryGroup,
  StoryViewerItem,
  STORY_UPLOAD_OPTIONS,
} from './stories.service';

@ApiTags('Stories')
@Controller('stories')
export class StoriesController {
  constructor(private readonly storiesService: StoriesService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lista historias activas (< 24h) agrupadas por autor',
  })
  @ApiResponse({ status: 200, description: 'Grupos de historias activas.' })
  findActive(
    @CurrentUser() user: PublicUser | null,
  ): Promise<StoryGroup[]> {
    return this.storiesService.findActiveGrouped(user?.id);
  }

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
        caption: { type: 'string', maxLength: 200 },
      },
    },
  })
  @ApiOperation({ summary: 'Sube una historia temporal de 24 horas' })
  @ApiResponse({ status: 201, description: 'Historia publicada.' })
  @ApiResponse({ status: 400, description: 'Imagen faltante o formato inválido.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @UseInterceptors(FileInterceptor('image', STORY_UPLOAD_OPTIONS))
  create(
    @CurrentUser() user: PublicUser,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: CreateStoryDto,
  ): Promise<EnrichedStory> {
    if (!file) {
      throw new BadRequestException('Debes adjuntar una imagen');
    }

    return this.storiesService.create(
      user.id,
      `/uploads/stories/${file.filename}`,
      dto,
    );
  }

  @Post(':id/view')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Marca una historia como vista (idempotente)' })
  @ApiResponse({ status: 200, description: 'Vista registrada.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 404, description: 'Historia no encontrada o expirada.' })
  markViewed(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ viewed: true; viewsCount: number }> {
    return this.storiesService.markViewed(id, user.id);
  }

  @Get(':id/views')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Lista quiénes vieron tu historia (solo accesible para el autor)',
  })
  @ApiResponse({ status: 200, description: 'Lista de espectadores.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 403, description: 'Solo el autor puede ver la lista.' })
  @ApiResponse({ status: 404, description: 'Historia no encontrada.' })
  getViewers(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
  ): Promise<StoryViewerItem[]> {
    return this.storiesService.getViewers(id, user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Elimina una historia propia' })
  @ApiResponse({ status: 200, description: 'Historia eliminada.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 403, description: 'No eres el autor de esta historia.' })
  @ApiResponse({ status: 404, description: 'Historia no encontrada.' })
  remove(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ deleted: true; id: string }> {
    return this.storiesService.remove(id, user.id);
  }
}
