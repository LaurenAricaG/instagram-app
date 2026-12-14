import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

export interface HealthStatus {
  status: 'ok';
  service: string;
  environment: string;
  timestamp: string;
}

export interface DbHealthStatus {
  status: 'connected' | 'disconnected';
  database: string;
  timestamp: string;
  error?: string;
}

/**
 * @Injectable() marca esta clase como un "Provider" en NestJS.
 * Nest puede crear una instancia única (singleton) e inyectarla
 * automáticamente en cualquier Controller o Service que la pida.
 */
@Injectable()
export class HealthService {
  // Inyección de Dependencias (DI): Nest nos entrega ConfigService y PrismaService.
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  getStatus(): HealthStatus {
    return {
      status: 'ok',
      service: 'instagram-api',
      environment: this.configService.get<string>('NODE_ENV', 'development'),
      timestamp: new Date().toISOString(),
    };
  }

  async checkDatabase(): Promise<DbHealthStatus> {
    const timestamp = new Date().toISOString();

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'connected',
        database: 'supabase-postgresql',
        timestamp,
      };
    } catch (err) {
      return {
        status: 'disconnected',
        database: 'supabase-postgresql',
        timestamp,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo conectar con Supabase PostgreSQL',
      };
    }
  }
}
