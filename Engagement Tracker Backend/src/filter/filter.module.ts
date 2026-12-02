import { Module } from '@nestjs/common';
import { AuditModule } from 'src/audit/audit.module';
import { FilterController } from './filter.controller';
import { FilterService } from './filter.service';

@Module({
  imports: [AuditModule],
  controllers: [FilterController],
  providers: [FilterService]
})
export class FilterModule {}
