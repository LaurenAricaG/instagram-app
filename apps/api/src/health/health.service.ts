import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface HealthStatus {
  status: 'ok';
  service: string;
  environment: string;
  timestamp: string;
}

/**
 * @Injectable() marca esta clase como un "Provider" en NestJS.
 * Nest puede crear una instancia única (singleton) e inyectarla
 * automáticamente en cualquier Controller o Service que la pida.
 */
@Injectable()
export class HealthService {
  // Inyección de Dependencias (DI): Nest nos entrega ConfigService automáticamente.
  constructor(private readonly configService: ConfigService) {}

  getStatus(): HealthStatus {
    return {
      status: 'ok',
      service: 'instagram-api',
      environment: this.configService.get<string>('NODE_ENV', 'development'),
      timestamp: new Date().toISOString(),
    };
  }
}
