import { Global, Module } from '@nestjs/common';
import { PrismaService, withSoftDeletes } from './prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

@Global()
@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true
  })],
  exports: [PrismaService],
  providers: [PrismaService, {
      provide: PrismaService,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const adapter = new PrismaPg({
          connectionString: config.getOrThrow('DATABASE_URL'),
        });
        const prisma = new PrismaClient({ adapter });
        return withSoftDeletes(prisma);
      },
    },]
})
export class PrismaModule {}