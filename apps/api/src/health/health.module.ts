import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

/**
 * @Module() agrupa una funcionalidad cohesiva en NestJS:
 * - controllers: qué clases escuchan rutas HTTP
 * - providers: qué servicios participan en la Inyección de Dependencias
 */
@Module({
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
