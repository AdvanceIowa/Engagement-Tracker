import { Module } from '@nestjs/common';
import { OrganizationalDetailsController } from './organizational-details.controller';
import { OrganizationalDetailsService } from './organizational-details.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuditModule } from 'src/audit/audit.module';

@Module({
  imports: [AuditModule, PrismaModule],
  controllers: [OrganizationalDetailsController],
  providers: [OrganizationalDetailsService]
})
export class OrganizationalDetailsModule {}
