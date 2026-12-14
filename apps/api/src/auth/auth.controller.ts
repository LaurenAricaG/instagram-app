import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PublicUser } from '../users/users.service';
import { AuthResponse, AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * Controlador de autenticación (/api/auth).
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registra una nueva cuenta y devuelve un JWT' })
  @ApiResponse({ status: 201, description: 'Cuenta creada y sesión iniciada.' })
  @ApiResponse({ status: 400, description: 'Datos inválidos (ValidationPipe).' })
  @ApiResponse({
    status: 409,
    description: 'Username o correo ya registrados.',
  })
  register(@Body() dto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Inicia sesión con username o correo y devuelve un JWT',
  })
  @ApiResponse({ status: 200, description: 'Inicio de sesión exitoso.' })
  @ApiResponse({ status: 401, description: 'Credenciales inválidas.' })
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Devuelve el perfil del usuario autenticado mediante JWT',
  })
  @ApiResponse({ status: 200, description: 'Usuario autenticado.' })
  @ApiResponse({ status: 401, description: 'Token faltante o inválido.' })
  me(@CurrentUser() user: PublicUser): PublicUser {
    return user;
  }
}
