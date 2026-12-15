import {
  Controller,
  Get,
  Param,
  Patch,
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
import {
  EnrichedNotification,
  NotificationsService,
} from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Lista las últimas 40 notificaciones del usuario' })
  @ApiResponse({ status: 200, description: 'Lista de notificaciones.' })
  findAll(@CurrentUser() user: PublicUser): Promise<EnrichedNotification[]> {
    return this.notificationsService.findForUser(user.id);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Devuelve el total de notificaciones sin leer' })
  @ApiResponse({ status: 200, description: 'Conteo de no leídas.' })
  getUnreadCount(@CurrentUser() user: PublicUser): Promise<{ count: number }> {
    return this.notificationsService.getUnreadCount(user.id);
  }

  // IMPORTANTE: ruta fija antes de ':id/read'
  @Patch('read-all')
  @ApiOperation({ summary: 'Marca todas las notificaciones como leídas' })
  @ApiResponse({ status: 200, description: 'Notificaciones marcadas.' })
  markAllRead(@CurrentUser() user: PublicUser): Promise<{ updated: number }> {
    return this.notificationsService.markAllRead(user.id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Marca una notificación específica como leída' })
  @ApiResponse({ status: 200, description: 'Notificación actualizada.' })
  @ApiResponse({ status: 403, description: 'No pertenece al usuario actual.' })
  @ApiResponse({ status: 404, description: 'Notificación no encontrada.' })
  markRead(
    @Param('id') id: string,
    @CurrentUser() user: PublicUser,
  ): Promise<EnrichedNotification> {
    return this.notificationsService.markRead(id, user.id);
  }
}
