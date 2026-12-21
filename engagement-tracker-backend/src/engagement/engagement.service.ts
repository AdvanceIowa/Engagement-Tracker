import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Engagement, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { EngagementDto } from './dto/engagement.dto';
import type { Request } from 'express';
import { AttachmentService } from '../attachment/attachment.service';

@Injectable()
export class EngagementService {
    constructor(private prisma: PrismaService, private audit: AuditService, private attachmentService: AttachmentService) {}

    async create(user: User, dto: EngagementDto, req: Request, files: Express.Multer.File[]) {
        const { programIds, counselingIds, facultyIds, contactIds, categoryId, ...rest } = dto;

        const programs = await this.prisma.program.findMany({ where: { id: { in: programIds } } });
        if(programs.length !== programIds.length) throw new NotFoundException('One or more programs not found');

        if (counselingIds && counselingIds.length > 0) {
            const counselings = await this.prisma.counseling.findMany({ where: { id: { in: counselingIds } } });
            if(counselings.length !== counselingIds.length) throw new NotFoundException('One or more counselings not found');
        }

        if (facultyIds && facultyIds.length > 0) {
            const faculty = await this.prisma.faculty.findMany({ where: { id: { in: facultyIds } } });
            if(faculty.length !== facultyIds.length) throw new NotFoundException('One or more faculty not found');
        }

        if (contactIds && contactIds.length > 0) {
            const contacts = await this.prisma.contact.findMany({ where: { id: { in: contactIds } } });
            if(contacts.length !== contactIds.length) throw new NotFoundException('One or more contacts not found');
        }

        const organization = await this.prisma.organization.findFirst({ where: { id: dto.organizationId } });
        if(!organization) throw new NotFoundException('Organization not found');

        const category = await this.prisma.category.findFirst({ where: { id: categoryId } });
        if(!category) throw new NotFoundException('Category not found');

        let engagement: Engagement;
        try {
            engagement = await this.prisma.engagement.create({
                data: {
                    ...rest,
                    categoryId,
                    createdById: user.id,
                    programs: { connect: programIds.map((id) => ({ id })) },
                    counselings: { connect: (counselingIds ?? []).map((id) => ({ id })) },
                    faculty: { connect: (facultyIds ?? []).map((id) => ({ id })) },
                    contacts: { connect: (contactIds ?? []).map((id) => ({ id })) },
                },
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create engagement');
        }

        if (files && files.length > 0) {
            await this.attachmentService.upload(user, engagement.id, files, req).catch((error) => {
                throw new InternalServerErrorException('Engagement created, but files failed to save, try to upload again later');
            });
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'ENGAGEMENT_CREATED', after: engagement, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Engagement created, but failed to log audit for ENGAGEMENT_CREATED');
        }

        return { message: 'Engagement created successfully', id: engagement.id };
    }

    async update(user: User, id: string, dto: EngagementDto, req: Request, files: Express.Multer.File[]) {
        const engagement = await this.prisma.engagement.findFirst({ where: { id } });
        if(!engagement) throw new NotFoundException('Engagement not found');

        const { programIds, counselingIds, facultyIds, contactIds, categoryId, ...rest } = dto;

        const programs = await this.prisma.program.findMany({ where: { id: { in: programIds } } });
        if(programs.length !== programIds.length) throw new NotFoundException('One or more programs not found');

        if (counselingIds && counselingIds.length > 0) {
            const counselings = await this.prisma.counseling.findMany({ where: { id: { in: counselingIds } } });
            if(counselings.length !== counselingIds.length) throw new NotFoundException('One or more counselings not found');
        }

        if (facultyIds && facultyIds.length > 0) {
            const faculty = await this.prisma.faculty.findMany({ where: { id: { in: facultyIds } } });
            if(faculty.length !== facultyIds.length) throw new NotFoundException('One or more faculty not found');
        }

        if (contactIds && contactIds.length > 0) {
            const contacts = await this.prisma.contact.findMany({ where: { id: { in: contactIds } } });
            if(contacts.length !== contactIds.length) throw new NotFoundException('One or more contacts not found');
        }

        const organization = await this.prisma.organization.findFirst({ where: { id: dto.organizationId } });
        if(!organization) throw new NotFoundException('Organization not found');

        const category = await this.prisma.category.findFirst({ where: { id: categoryId } });
        if(!category) throw new NotFoundException('Category not found');

        let updatedEngagement: Engagement;
        try {
            updatedEngagement = await this.prisma.engagement.update({
                where: { id },
                data: {
                    ...rest,
                    categoryId,
                    createdById: user.id,
                    programs: { set: programIds.map((programId) => ({ id: programId })) },
                    ...(counselingIds !== undefined && { counselings: { set: counselingIds.map((counselingId) => ({ id: counselingId })) } }),
                    ...(facultyIds !== undefined && { faculty: { set: facultyIds.map((facultyId) => ({ id: facultyId })) } }),
                    ...(contactIds !== undefined && { contacts: { set: contactIds.map((contactId) => ({ id: contactId })) } }),
                },
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update engagement');
        }

        if (files && files.length > 0) {
            await this.attachmentService.upload(user, engagement.id, files, req).catch((error) => {
                throw new InternalServerErrorException('Engagement created, but files failed to save, try to upload again later');
            }).catch(() => {
                throw new InternalServerErrorException('Engagement updated, but files failed to save, try to upload again later');
            });
        }        

        try {
            const statusChanged = engagement.status !== updatedEngagement.status;
            await this.audit.log({
                actorId: user.id,
                action: statusChanged ? 'ENGAGEMENT_STATUS_CHANGED' : 'ENGAGEMENT_UPDATED',
                before: engagement,
                after: updatedEngagement,
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            });
        } catch (error) {
            throw new InternalServerErrorException('Engagement updated, but failed to log audit for ENGAGEMENT_UPDATED');
        }

        return { message: 'Engagement updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const engagement = await this.prisma.engagement.findFirst({ where: { id } });
        if(!engagement) throw new NotFoundException('Engagement not found');

        try {
            await this.prisma.engagement.update({ where: { id }, data: { deletedAt: new Date() } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete engagement');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'ENGAGEMENT_DELETED', before: engagement, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Engagement deleted, but failed to log audit for ENGAGEMENT_DELETED');
        }

        return { message: 'Engagement deleted successfully' };
    }

    async recover(user: User, id: string, req: Request) {
        const engagement = await this.prisma.engagement.findFirst({ where: { id, deletedAt: { not: null } } });
        if(!engagement) throw new NotFoundException('Engagement not found');

        try {
            await this.prisma.engagement.update({ where: { id }, data: { deletedAt: null } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to recover engagement');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'ENGAGEMENT_RECOVERED', after: engagement, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Engagement recovered, but failed to log audit for ENGAGEMENT_RECOVERED');
        }

        return { message: 'Engagement recovered successfully' };
    }

    private readonly include = {
        programs: true,
        counselings: true,
        faculty: true,
        category: true,
        organization: { select: { id: true, name: true } },
        contacts: { select: { id: true, firstName: true, lastName: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        speaking: true,
        organizational: true,
        business: true,
    };

    async getAll() {
        const engagements = await this.prisma.engagement.findMany({
            where: { deletedAt: undefined },
            include:{
                attachment: true,
                ...this.include
            },
            orderBy: { date: 'desc' },
        });
        return engagements;
    }

    async getById(id: string) {
        const engagement = await this.prisma.engagement.findFirst({
            where: { id, deletedAt: undefined },
            include: {
                attachment: true,
                ...this.include,
            },
        });
        if(!engagement) throw new NotFoundException('Engagement not found');
        return engagement;
    }
}
