import { Module } from '@nestjs/common';
import { CounselingController } from './counseling.controller';
import { CounselingService } from './counseling.service';
import { AuditModule } from 'src/audit/audit.module';

@Module({
  controllers: [CounselingController],
  providers: [CounselingService],
  imports: [AuditModule],
})
export class CounselingModule {}
