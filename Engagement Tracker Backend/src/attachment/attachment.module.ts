import { Module } from '@nestjs/common';
import { AttachmentController } from './attachment.controller';
import { AttachmentService } from './attachment.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuditModule } from 'src/audit/audit.module';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';

@Module({
  imports: [AuditModule, PrismaModule, CloudinaryModule],
  controllers: [AttachmentController],
  providers: [AttachmentService],
  exports: [AttachmentService]
})
export class AttachmentModule {}
