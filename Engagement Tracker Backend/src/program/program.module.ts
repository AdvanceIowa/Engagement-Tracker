import { Module } from '@nestjs/common';
import { ProgramController } from './program.controller';
import { ProgramService } from './program.service';
import { AuditModule } from 'src/audit/audit.module';

@Module({
  controllers: [ProgramController],
  providers: [ProgramService],
  imports: [AuditModule],
})
export class ProgramModule {}
