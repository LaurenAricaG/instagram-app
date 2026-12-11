import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';

/**
 * Módulo raíz de la aplicación.
 * ConfigModule.forRoot({ isGlobal: true }) carga el archivo .env
 * y hace que ConfigService esté disponible en todos los módulos.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    HealthModule,
  ],
})
export class AppModule {}
