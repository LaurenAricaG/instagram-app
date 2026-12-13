import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * @Global() hace que los providers exportados por este módulo (PrismaService)
 * estén disponibles en toda la aplicación sin tener que importar PrismaModule
 * manualmente en cada módulo nuevo (UsersModule, PostsModule, AuthModule, etc.).
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
