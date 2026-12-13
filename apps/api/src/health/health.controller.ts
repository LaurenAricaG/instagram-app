import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthService, HealthStatus } from './health.service';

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
}
