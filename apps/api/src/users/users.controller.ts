import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Actualiza parcialmente un usuario por su ID' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  @ApiResponse({
    status: 409,
    description: 'Username o correo ya registrados.',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ): Promise<PublicUser> {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Elimina un usuario por su ID' })
  @ApiResponse({ status: 200, description: 'Usuario eliminado.' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado.' })
  remove(@Param('id') id: string): Promise<{ deleted: true; id: string }> {
    return this.usersService.remove(id);
  }
}
