import { Logger } from '@nestjs/common';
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

  // Todas las rutas del backend empezarán con /api (ej: /api/health)
  app.setGlobalPrefix('api');

  // Permitimos peticiones desde el frontend en Next.js
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
  });

  // Documentación interactiva automática con Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Instagram Clone API')
    .setDescription('API de práctica construida con NestJS')
    .setVersion('0.1.0')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(port);
  logger.log(`API corriendo en http://localhost:${port}/api`);
  logger.log(`Swagger Docs disponible en http://localhost:${port}/api/docs`);
}

bootstrap();
