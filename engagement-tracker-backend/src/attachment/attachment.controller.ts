import { Controller, Delete, Get, Param, Post, Req, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AttachmentService } from './attachment.service';
import { GetUser } from '../auth/decorator';
import { JwtGuard } from '../auth/guard';
import type { UploadableFile } from '../cloudinary/interface';
import type { User } from '../../generated/prisma/client';
import type { Request } from 'express';

const MAX_ATTACHMENT_SIZE_BYTES = 15 * 1024 * 1024;

@UseGuards(JwtGuard)
@Controller('engagements/:engagementId/attachments')
export class AttachmentController {
    constructor(private attachmentService: AttachmentService) {}

    @Post()
    @UseInterceptors(FilesInterceptor('file', undefined, { limits: { fileSize: MAX_ATTACHMENT_SIZE_BYTES } }))
    upload(
        @GetUser() user: User,
        @Param('engagementId') engagementId: string,
        @UploadedFiles() files: UploadableFile[],
        @Req() req: Request,
    ) {
        return this.attachmentService.upload(user, engagementId, files, req);
    }

    @Get()
    getAll(@Param('engagementId') engagementId: string) {
        return this.attachmentService.getAllForEngagement(engagementId);
    }

    @Delete(':attachmentId')
    delete(@GetUser() user: User, @Param('attachmentId') attachmentId: string, @Req() req: Request) {
        return this.attachmentService.delete(user, attachmentId, req);
    }
}
