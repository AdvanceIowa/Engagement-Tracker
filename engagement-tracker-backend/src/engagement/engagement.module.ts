import { Module } from '@nestjs/common';
import { EngagementController } from './engagement.controller';
import { EngagementService } from './engagement.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuditModule } from 'src/audit/audit.module';
import { AttachmentModule } from 'src/attachment/attachment.module';

@Module({
  imports: [AuditModule, PrismaModule, AttachmentModule],
  controllers: [EngagementController],
  providers: [EngagementService]
})
export class EngagementModule {}
