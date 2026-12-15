import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { FollowsModule } from './follows/follows.module';
import { HealthModule } from './health/health.module';
import { InteractionsModule } from './interactions/interactions.module';
import { PostsModule } from './posts/posts.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';

/**
 * Módulo raíz de la aplicación.
 * ConfigModule y PrismaModule son globales: sus servicios quedan disponibles
 * en toda la app sin reimportarlos en cada feature module.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    HealthModule,
    UsersModule,
    AuthModule,
    PostsModule,
    InteractionsModule,
    FollowsModule,
  ],
})
export class AppModule {}
