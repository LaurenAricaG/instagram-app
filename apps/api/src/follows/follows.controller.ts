import {
  Controller,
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
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { EnrichedUser, PublicUser } from '../users/users.service';
import { FollowsService } from './follows.service';

@ApiTags('Follows')
@Controller('users')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':username/follow')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Seguir o dejar de seguir a un usuario' })
  @ApiResponse({ status: 200, description: 'Estado actualizado de seguimiento.' })
  @ApiResponse({ status: 400, description: 'No puedes seguirte a ti mismo.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  toggleFollow(
    @Param('username') username: string,
    @CurrentUser() user: PublicUser,
  ): Promise<{ following: boolean; followersCount: number }> {
    return this.followsService.toggleFollow(username, user.id);
  }

  @Get(':username/followers')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista los seguidores de un usuario' })
  @ApiResponse({ status: 200, description: 'Lista de seguidores.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  getFollowers(
    @Param('username') username: string,
    @CurrentUser() user: PublicUser | null,
  ): Promise<EnrichedUser[]> {
    return this.followsService.getFollowers(username, user?.id);
  }

  @Get(':username/following')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lista las cuentas que sigue un usuario' })
  @ApiResponse({ status: 200, description: 'Lista de seguidos.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  getFollowing(
    @Param('username') username: string,
    @CurrentUser() user: PublicUser | null,
  ): Promise<EnrichedUser[]> {
    return this.followsService.getFollowing(username, user?.id);
  }
}
