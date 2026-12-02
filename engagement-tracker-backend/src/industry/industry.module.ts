import { Module } from '@nestjs/common';
import { IndustryService } from './industry.service';
import { IndustryController } from './industry.controller';
import { AuditModule } from 'src/audit/audit.module';

@Module({
    imports: [AuditModule],
    providers: [IndustryService],
    controllers: [IndustryController],
})
export class IndustryModule {}
