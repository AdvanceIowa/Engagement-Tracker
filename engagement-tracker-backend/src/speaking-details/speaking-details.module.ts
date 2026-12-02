import { Module } from '@nestjs/common';
import { SpeakingDetailsController } from './speaking-details.controller';
import { SpeakingDetailsService } from './speaking-details.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuditModule } from 'src/audit/audit.module';

@Module({
  imports: [AuditModule, PrismaModule],
  controllers: [SpeakingDetailsController],
  providers: [SpeakingDetailsService]
})
export class SpeakingDetailsModule {}
