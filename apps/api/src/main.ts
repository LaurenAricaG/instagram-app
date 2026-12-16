import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = new Logger('Bootstrap');

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3001);
  const frontendUrl = configService.get<string>(
    'FRONTEND_URL',
    'http://localhost:3000',
  );

  // Asegura la carpeta de uploads locales y la expone públicamente en /uploads/
  const uploadsDir = join(process.cwd(), 'uploads');
  mkdirSync(join(uploadsDir, 'posts'), { recursive: true });
  mkdirSync(join(uploadsDir, 'stories'), { recursive: true });
  app.useStaticAssets(uploadsDir, { prefix: '/uploads/' });

  // Todas las rutas del backend empezarán con /api (ej: /api/health, /api/users, /api/posts)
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
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  logger.log(`API corriendo en http://localhost:${port}/api`);
  logger.log(`Swagger Docs disponible en http://localhost:${port}/api/docs`);
}

bootstrap();
