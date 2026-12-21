import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { BusinessAssistanceDetails, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { BusinessAssistanceDetailsDto } from './dto/business-assistance-details.dto';
import type { Request } from 'express';

@Injectable()
export class BusinessAssistanceDetailsService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async create(user: User, dto: BusinessAssistanceDetailsDto, req: Request) {
        const engagement = await this.prisma.engagement.findFirst({ where: { id: dto.engagementId }, include: { category: true } });
        if(!engagement) throw new NotFoundException('Engagement not found');
        if(engagement.category.key !== 'BUSINESS_ASSISTANCE') throw new BadRequestException('Engagement is not a business assistance engagement');

        const existing = await this.prisma.businessAssistanceDetails.findFirst({ where: { engagementId: dto.engagementId } });
        if(existing) throw new ConflictException('Business assistance details already exist for this engagement');

        let businessAssistanceDetails: BusinessAssistanceDetails;
        try {
            businessAssistanceDetails = await this.prisma.businessAssistanceDetails.create({ data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create business assistance details');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'BUSINESS_ASSISTANCE_DETAILS_CREATED', after: businessAssistanceDetails, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Business assistance details created, but failed to log audit for BUSINESS_ASSISTANCE_DETAILS_CREATED');
        }

        return { message: 'Business assistance details created successfully' };
    }

    async update(user: User, id: string, dto: BusinessAssistanceDetailsDto, req: Request) {
        const businessAssistanceDetails = await this.prisma.businessAssistanceDetails.findFirst({ where: { id } });
        if(!businessAssistanceDetails) throw new NotFoundException('Business assistance details not found');

        let updatedBusinessAssistanceDetails: BusinessAssistanceDetails;
        try {
            updatedBusinessAssistanceDetails = await this.prisma.businessAssistanceDetails.update({ where: { id }, data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update business assistance details');
        }

        try {
            await this.audit.log({
                actorId: user.id,
                action: 'BUSINESS_ASSISTANCE_DETAILS_UPDATED',
                before: businessAssistanceDetails,
                after: updatedBusinessAssistanceDetails,
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            });
        } catch (error) {
            throw new InternalServerErrorException('Business assistance details updated, but failed to log audit for BUSINESS_ASSISTANCE_DETAILS_UPDATED');
        }

        return { message: 'Business assistance details updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const businessAssistanceDetails = await this.prisma.businessAssistanceDetails.findFirst({ where: { id } });
        if(!businessAssistanceDetails) throw new NotFoundException('Business assistance details not found');

        try {
            await this.prisma.businessAssistanceDetails.delete({ where: { id } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete business assistance details');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'BUSINESS_ASSISTANCE_DETAILS_DELETED', before: businessAssistanceDetails, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Business assistance details deleted, but failed to log audit for BUSINESS_ASSISTANCE_DETAILS_DELETED');
        }

        return { message: 'Business assistance details deleted successfully' };
    }

    async getAll() {
        return await this.prisma.businessAssistanceDetails.findMany();
    }

    async getById(id: string) {
        const businessAssistanceDetails = await this.prisma.businessAssistanceDetails.findFirst({ where: { id } });
        if(!businessAssistanceDetails) throw new NotFoundException('Business assistance details not found');
        return businessAssistanceDetails;
    }
}
