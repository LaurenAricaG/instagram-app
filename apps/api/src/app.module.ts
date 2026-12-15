import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { FollowsModule } from './follows/follows.module';
import { HealthModule } from './health/health.module';
import { InteractionsModule } from './interactions/interactions.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PostsModule } from './posts/posts.module';
import { PrismaModule } from './prisma/prisma.module';
import { StoriesModule } from './stories/stories.module';
import { UsersModule } from './users/users.module';

/**
 * Módulo raíz de la aplicación.
 * ConfigModule y PrismaModule son globales: sus servicios quedan disponibles
 * en toda la app sin reimportarlos en cada feature module.
 * ScheduleModule.forRoot() habilita tareas programadas (@Cron) como la limpieza de Stories.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    HealthModule,
    UsersModule,
    AuthModule,
    PostsModule,
    InteractionsModule,
    FollowsModule,
    StoriesModule,
    NotificationsModule,
  ],
})
export class AppModule {}
