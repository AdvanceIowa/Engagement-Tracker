import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Industry, User } from '../../generated/prisma/client';
import type { Request } from 'express';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { IndustryDto } from './dto/industry.dto';

@Injectable()
export class IndustryService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async add(user: User, dto: IndustryDto, req: Request) {
        const existingIndustry = await this.prisma.industry.findFirst({ where: { name: dto.name } });
        if(existingIndustry) throw new ConflictException('Industry already exists');

        let industry: Industry;
        try {
            industry = await this.prisma.industry.create({ data: { name: dto.name } });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Industry name already exists');
            throw new InternalServerErrorException('Failed to create industry');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'INDUSTRY_CREATED', after: industry, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Industry created, but failed to log audit for INDUSTRY_CREATED');
        }

        return { message: 'Industry created successfully' };
    }

    async update(user: User, id: string, dto: IndustryDto, req: Request) {
        const industry = await this.prisma.industry.findFirst({ where: { id } });
        if(!industry) throw new NotFoundException('Industry not found');

        let updatedIndustry: Industry;
        try {
            updatedIndustry = await this.prisma.industry.update({ where: { id }, data: { name: dto.name } });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Industry name already exists');
            throw new InternalServerErrorException('Failed to update industry');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'INDUSTRY_UPDATED', before: industry, after: updatedIndustry, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Industry updated, but failed to log audit for INDUSTRY_UPDATED');
        }

        return { message: 'Industry updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const industry = await this.prisma.industry.findFirst({ where: { id } });
        if(!industry) throw new NotFoundException('Industry not found');
        if(industry.isActive === false) throw new ConflictException('Industry is already deleted');

        try {
            await this.prisma.industry.update({ where: { id }, data: { isActive: false } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete industry');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'INDUSTRY_DELETED', metadata: { id, name: industry.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Industry deleted, but failed to log audit for INDUSTRY_DELETED');
        }

        return { message: 'Industry deleted successfully' };
    }

    async recover(user: User, id: string, req: Request) {
        const industry = await this.prisma.industry.findFirst({ where: { id } });
        if(!industry) throw new NotFoundException('Industry not found');
        if(industry.isActive === true) throw new ConflictException('Industry is already active');

        try {
            await this.prisma.industry.update({ where: { id }, data: { isActive: true } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to recover industry');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'INDUSTRY_RECOVERED', metadata: { id, name: industry.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Industry recovered, but failed to log audit for INDUSTRY_RECOVERED');
        }

        return { message: 'Industry recovered successfully' };
    }

    async getAll() {
        return this.prisma.industry.findMany();
    }

    async getById(id: string) {
        const industry = await this.prisma.industry.findFirst({ where: { id } });
        if(!industry) throw new NotFoundException('Industry not found');
        return industry;
    }
}
