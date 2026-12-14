import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3001);
  const frontendUrl = configService.get<string>(
    'FRONTEND_URL',
    'http://localhost:3000',
  );

  // Todas las rutas del backend empezarán con /api (ej: /api/health, /api/users)
  app.setGlobalPrefix('api');

  /**
   * ValidationPipe global para proteger todos los endpoints con DTOs:
   * - whitelist: elimina campos que no estén declarados en el DTO
   * - forbidNonWhitelisted: responde 400 si envían campos extra no permitidos
   * - transform: convierte tipos automáticamente al tipo declarado en el DTO
   */
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Permitimos peticiones desde el frontend en Next.js
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
  });

  // Documentación interactiva automática con Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Instagram Clone API')
    .setDescription('API de práctica construida con NestJS + Prisma + Supabase')
    .setVersion('0.3.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  logger.log(`API corriendo en http://localhost:${port}/api`);
  logger.log(`Swagger Docs disponible en http://localhost:${port}/api/docs`);
}

bootstrap();
