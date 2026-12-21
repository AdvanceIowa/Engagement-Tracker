import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { OrganizationalDetails, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { OrganizationalDetailsDto } from './dto/organizational-details.dto';
import type { Request } from 'express';

@Injectable()
export class OrganizationalDetailsService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async create(user: User, dto: OrganizationalDetailsDto, req: Request) {
        const engagement = await this.prisma.engagement.findFirst({ where: { id: dto.engagementId }, include: { category: true } });
        if(!engagement) throw new NotFoundException('Engagement not found');
        if(engagement.category.key !== 'ORGANIZATIONAL') throw new BadRequestException('Engagement is not an organizational engagement');

        const existing = await this.prisma.organizationalDetails.findFirst({ where: { engagementId: dto.engagementId } });
        if(existing) throw new ConflictException('Organizational details already exist for this engagement');

        let organizationalDetails: OrganizationalDetails;
        try {
            organizationalDetails = await this.prisma.organizationalDetails.create({ data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create organizational details');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'ORGANIZATIONAL_DETAILS_CREATED', after: organizationalDetails, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Organizational details created, but failed to log audit for ORGANIZATIONAL_DETAILS_CREATED');
        }

        return { message: 'Organizational details created successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const organizationalDetails = await this.prisma.organizationalDetails.findFirst({ where: { id } });
        if(!organizationalDetails) throw new NotFoundException('Organizational details not found');

        try {
            await this.prisma.organizationalDetails.delete({ where: { id } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete organizational details');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'ORGANIZATIONAL_DETAILS_DELETED', before: organizationalDetails, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Organizational details deleted, but failed to log audit for ORGANIZATIONAL_DETAILS_DELETED');
        }

        return { message: 'Organizational details deleted successfully' };
    }

    async getAll() {
        return await this.prisma.organizationalDetails.findMany();
    }

    async getById(id: string) {
        const organizationalDetails = await this.prisma.organizationalDetails.findFirst({ where: { id } });
        if(!organizationalDetails) throw new NotFoundException('Organizational details not found');
        return organizationalDetails;
    }
}
