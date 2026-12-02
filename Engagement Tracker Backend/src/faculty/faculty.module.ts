import { Module } from '@nestjs/common';
import { FacultyService } from './faculty.service';
import { FacultyController } from './faculty.controller';
import { AuditModule } from 'src/audit/audit.module';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
    imports: [AuditModule, PrismaModule],
    providers: [FacultyService],
    controllers: [FacultyController],
})
export class FacultyModule {}
