import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PublicUser, UsersService } from './users.service';

/**
 * Controlador REST para gestionar perfiles de usuario (/api/users).
 */
@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lista usuarios o filtra por búsqueda (?search=)' })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Texto para buscar por username o nombre completo',
  })
  @ApiResponse({ status: 200, description: 'Lista de usuarios públicos.' })
  findAll(@Query('search') search?: string): Promise<PublicUser[]> {
    return this.usersService.findAll(search);
  }

  @Get(':username')
  @ApiOperation({ summary: 'Obtiene el perfil público por username' })
  @ApiResponse({ status: 200, description: 'Perfil del usuario.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  findByUsername(@Param('username') username: string): Promise<PublicUser> {
    return this.usersService.findByUsername(username);
  }

  @Post()
  @ApiOperation({ summary: 'Crea un nuevo usuario validado con DTO' })
  @ApiResponse({ status: 201, description: 'Usuario creado correctamente.' })
  @ApiResponse({ status: 400, description: 'Datos inválidos (ValidationPipe).' })
  @ApiResponse({
    status: 409,
    description: 'Username o correo ya registrados.',
  })
  create(@Body() dto: CreateUserDto): Promise<PublicUser> {
    return this.usersService.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualiza parcialmente tu propio perfil por ID' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({
    status: 403,
    description: 'No puedes modificar la cuenta de otro usuario.',
  })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  @ApiResponse({
    status: 409,
    description: 'Username o correo ya registrados.',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() currentUser: PublicUser,
  ): Promise<PublicUser> {
    this.ensureSelf(currentUser, id);
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Elimina tu propio usuario por ID' })
  @ApiResponse({ status: 200, description: 'Usuario eliminado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  @ApiResponse({
    status: 403,
    description: 'No puedes eliminar la cuenta de otro usuario.',
  })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  remove(
    @Param('id') id: string,
    @CurrentUser() currentUser: PublicUser,
  ): Promise<{ deleted: true; id: string }> {
    this.ensureSelf(currentUser, id);
    return this.usersService.remove(id);
  }

  private ensureSelf(currentUser: PublicUser, targetId: string): void {
    if (currentUser.id !== targetId) {
      throw new ForbiddenException(
        'Solo puedes modificar o eliminar tu propio perfil',
      );
    }
  }
}
