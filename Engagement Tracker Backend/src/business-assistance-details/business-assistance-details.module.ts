import { Module } from '@nestjs/common';
import { BusinessAssistanceDetailsController } from './business-assistance-details.controller';
import { BusinessAssistanceDetailsService } from './business-assistance-details.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuditModule } from 'src/audit/audit.module';

@Module({
  imports: [AuditModule, PrismaModule],
  controllers: [BusinessAssistanceDetailsController],
  providers: [BusinessAssistanceDetailsService]
})
export class BusinessAssistanceDetailsModule {}
