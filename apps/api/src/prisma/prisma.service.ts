import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * @Injectable() convierte a PrismaService en un Provider manejado por NestJS.
 * Al extender PrismaClient, este servicio es el punto único de acceso a Supabase.
 * - OnModuleInit: se ejecuta cuando NestJS inicia el módulo.
 * - OnModuleDestroy: cierra la conexión limpiamente al apagar el servidor.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Conectado a PostgreSQL (Supabase)');
    } catch {
      this.logger.warn(
        'No se pudo conectar a PostgreSQL al iniciar. Configura DATABASE_URL y DIRECT_URL en apps/api/.env y ejecuta pnpm db:migrate.',
      );
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
