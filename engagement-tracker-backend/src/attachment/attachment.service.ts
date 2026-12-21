import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Attachment, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { UploadableFile } from '../cloudinary/interface';
import type { Request } from 'express';

@Injectable()
export class AttachmentService {
    constructor(private prisma: PrismaService, private audit: AuditService, private cloudinary: CloudinaryService) {}

    async upload(user: User, engagementId: string, files: UploadableFile[], req: Request) {
        if(!files || files.length === 0) throw new BadRequestException('No files provided');

        const engagement = await this.prisma.engagement.findFirst({ where: { id: engagementId } });
        if(!engagement) throw new NotFoundException('Engagement not found');

        const attachments: Attachment[] = [];
        try {
            for(const file of files) {
                const uploadResult = await this.cloudinary.uploadAttachment(file);
                const saveAttachment = await this.prisma.attachment.create({
                    data: {
                        engagementId,
                        originalFileName: file.originalname,
                        url: uploadResult.secure_url,
                        publicId: uploadResult.public_id,
                    },
                });
                attachments.push(saveAttachment);
            }
        } catch (error) {
            throw new InternalServerErrorException('Failed to upload attachment');
        }
        
        try {
            await this.audit.log({
                actorId: user.id,
                action: 'ATTACHMENT_UPLOADED',
                after: { attachments },
                metadata: { engagementId },
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            });
        } catch (error) {
            throw new InternalServerErrorException('Attachment uploaded, but failed to log audit for ATTACHMENT_UPLOADED');
        }

        return { message: 'Attachment uploaded successfully', ids: attachments.map((a) => a.id) };
    }

    async delete(user: User, id: string, req: Request) {
        const attachment = await this.prisma.attachment.findFirst({ where: { id } });
        if(!attachment) throw new NotFoundException('Attachment not found');

        try {
            await this.prisma.attachment.delete({ where: { id } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete attachment');
        }

        try {
            // Cloudinary's delivery URL embeds the resource type it was stored
            // under (image vs raw), so we recover it from the URL rather than
            // needing a dedicated column for it.
            const resourceType = attachment.url.includes('/raw/upload/') ? 'raw' : 'image';
            await this.cloudinary.deleteAttachment(attachment.publicId, resourceType);
        } catch (error) {
            throw new InternalServerErrorException('Attachment record deleted, but failed to remove file from storage');
        }

        try {
            await this.audit.log({
                actorId: user.id,
                action: 'ATTACHMENT_DELETED',
                before: attachment,
                metadata: { engagementId: attachment.engagementId },
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            });
        } catch (error) {
            throw new InternalServerErrorException('Attachment deleted, but failed to log audit for ATTACHMENT_DELETED');
        }

        return { message: 'Attachment deleted successfully' };
    }

    async getAllForEngagement(engagementId: string) {
        return await this.prisma.attachment.findMany({
            where: { engagementId },
            orderBy: { uploadedAt: 'desc' },
        });
    }
}
