import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SpeakingDetails, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { SpeakingDetailsDto } from './dto/speaking-details.dto';
import type { Request } from 'express';

@Injectable()
export class SpeakingDetailsService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async create(user: User, dto: SpeakingDetailsDto, req: Request) {
        const engagement = await this.prisma.engagement.findFirst({ where: { id: dto.engagementId }, include: { category: true } });
        if(!engagement) throw new NotFoundException('Engagement not found');
        if(engagement.category.key !== 'SPEAKING') throw new BadRequestException('Engagement is not a speaking engagement');

        const existing = await this.prisma.speakingDetails.findFirst({ where: { engagementId: dto.engagementId } });
        if(existing) throw new ConflictException('Speaking details already exist for this engagement');

        let speakingDetails: SpeakingDetails;
        try {
            speakingDetails = await this.prisma.speakingDetails.create({
                data: dto,
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create speaking details');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'SPEAKING_DETAILS_CREATED', after: speakingDetails, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Speaking details created, but failed to log audit for SPEAKING_DETAILS_CREATED');
        }

        return { message: 'Speaking details created successfully' };
    }

    async update(user: User, id: string, dto: SpeakingDetailsDto, req: Request) {
        const speakingDetails = await this.prisma.speakingDetails.findFirst({ where: { id } });
        if(!speakingDetails) throw new NotFoundException('Speaking details not found');

        let updatedSpeakingDetails: SpeakingDetails;
        try {
            updatedSpeakingDetails = await this.prisma.speakingDetails.update({
                where: { id },
                data: dto,
            });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update speaking details');
        }

        try {
            await this.audit.log({
                actorId: user.id,
                action: 'SPEAKING_DETAILS_UPDATED',
                before: speakingDetails,
                after: updatedSpeakingDetails,
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
            });
        } catch (error) {
            throw new InternalServerErrorException('Speaking details updated, but failed to log audit for SPEAKING_DETAILS_UPDATED');
        }

        return { message: 'Speaking details updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const speakingDetails = await this.prisma.speakingDetails.findFirst({ where: { id } });
        if(!speakingDetails) throw new NotFoundException('Speaking details not found');

        try {
            await this.prisma.speakingDetails.delete({ where: { id } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete speaking details');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'SPEAKING_DETAILS_DELETED', before: speakingDetails, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Speaking details deleted, but failed to log audit for SPEAKING_DETAILS_DELETED');
        }

        return { message: 'Speaking details deleted successfully' };
    }

    async getAll() {
        return await this.prisma.speakingDetails.findMany();
    }

    async getById(id: string) {
        const speakingDetails = await this.prisma.speakingDetails.findFirst({ where: { id } });
        if(!speakingDetails) throw new NotFoundException('Speaking details not found');
        return speakingDetails;
    }
}
