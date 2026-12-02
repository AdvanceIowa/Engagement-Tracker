import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { EmailModule } from './email/email.module';
import { OrganizationModule } from './organization/organization.module';
import { AuditModule } from './audit/audit.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ContactModule } from './contact/contact.module';
import { ErrorLogModule } from './error-log/error-log.module';
import { ProgramModule } from './program/program.module';
import { EngagementModule } from './engagement/engagement.module';
import { SpeakingDetailsModule } from './speaking-details/speaking-details.module';
import { OrganizationalDetailsModule } from './organizational-details/organizational-details.module';
import { BusinessAssistanceDetailsModule } from './business-assistance-details/business-assistance-details.module';
import { FilterModule } from './filter/filter.module';
import { AttachmentModule } from './attachment/attachment.module';
import { FacultyModule } from './faculty/faculty.module';
import { IndustryModule } from './industry/industry.module';
import { CategoryModule } from './category/category.module';
import { CounselingModule } from './counseling/counseling.module';
import { ReportModule } from './report/report.module';

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true
  }), MongooseModule.forRootAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      uri: config.getOrThrow<string>('MONGODB_URI'),
    }),
  }), UserModule, PrismaModule, ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 500,
      },
    ]), AuthModule, EmailModule, OrganizationModule, AuditModule, ContactModule, ErrorLogModule, ProgramModule, EngagementModule, SpeakingDetailsModule, OrganizationalDetailsModule, BusinessAssistanceDetailsModule, FilterModule, AttachmentModule, FacultyModule, IndustryModule, CategoryModule, CounselingModule, ReportModule],
    providers: [
      {
        provide: APP_GUARD,
        useClass: ThrottlerGuard
      },
    ]
})

export class AppModule {}
