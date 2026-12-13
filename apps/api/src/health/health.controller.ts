import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  DbHealthStatus,
  HealthService,
  HealthStatus,
} from './health.service';

/**
 * @Controller('health') define la ruta base de este controlador.
 * Como en main.ts pusimos el prefijo global 'api', la ruta final será:
 * GET /api/health
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  // Pedimos HealthService por constructor; el Controller solo maneja HTTP,
  // mientras que la lógica vive en el Service.
  constructor(private readonly healthService: HealthService) {}

  /**
   * @Get() atiende peticiones HTTP GET en /api/health.
   */
  @Get()
  @ApiOperation({ summary: 'Verifica que el servidor NestJS está activo' })
  @ApiResponse({
    status: 200,
    description: 'Servidor operativo y respondiendo correctamente.',
  })
  check(): HealthStatus {
    return this.healthService.getStatus();
  }

  /**
   * @Get('db') atiende GET /api/health/db para verificar la conexión a Supabase.
   */
  @Get('db')
  @ApiOperation({
    summary: 'Verifica la conexión a PostgreSQL (Supabase) mediante Prisma',
  })
  @ApiResponse({
    status: 200,
    description: 'Estado actual de la conexión a la base de datos.',
  })
  checkDatabase(): Promise<DbHealthStatus> {
    return this.healthService.checkDatabase();
  }
}
