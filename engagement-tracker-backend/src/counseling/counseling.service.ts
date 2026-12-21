import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Counseling, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { Request } from 'express';
import { CounselingDto } from './dto/counseling.dto';

@Injectable()
export class CounselingService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async add(user: User, dto: CounselingDto, req: Request) {
        const existingCounseling = await this.prisma.counseling.findFirst({ where: { name: dto.name } });
        if(existingCounseling) throw new ConflictException('Counseling already exists');

        let counseling: Counseling;
        try {
            counseling = await this.prisma.counseling.create({
                data: {
                    name: dto.name,
                },
            });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Counseling name already exists');
            throw new InternalServerErrorException('Failed to create counseling');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'COUNSELING_CREATED', after: { name: counseling.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Counseling created, but failed to log audit for COUNSELING_CREATED');
        }

        return { message: 'Counseling created successfully' };
    }

    async update(user: User, id: string, dto: CounselingDto, req: Request) {
        const counseling = await this.prisma.counseling.findFirst({ where: { id } });
        if(!counseling) throw new NotFoundException('Counseling not found');

        let updatedCounseling: Counseling;
        try {
            updatedCounseling = await this.prisma.counseling.update({
                where: { id },
                data: {
                    name: dto.name,
                },
            });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Counseling name already exists');
            throw new InternalServerErrorException('Failed to update counseling');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'COUNSELING_UPDATED', before: { name: counseling.name }, after: { name: updatedCounseling.name }, ipAddress: req.ip, userAgent: req.get('User-Agent'), metadata: { id: counseling.id, updatedName: dto.name } });
        } catch (error) {
            throw new InternalServerErrorException('Counseling updated, but failed to log audit for COUNSELING_UPDATED');
        }

        return { message: 'Counseling updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const counseling = await this.prisma.counseling.findFirst({ where: { id } });
        if(!counseling) throw new NotFoundException('Counseling not found');
        if(counseling.isActive === false) throw new ConflictException('Counseling is already deleted');

        try {
            await this.prisma.counseling.update({ where: { id }, data: { isActive: false } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete counseling');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'COUNSELING_DELETED', metadata: { id, name: counseling.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Counseling deleted, but failed to log audit for COUNSELING_DELETED');
        }

        return { message: 'Counseling deleted successfully' };
    }

    async recover(user: User, id: string, req: Request) {
        const counseling = await this.prisma.counseling.findFirst({ where: { id } });
        if(!counseling) throw new NotFoundException('Counseling not found');
        if(counseling.isActive === true) throw new ConflictException('Counseling is already active');

        try {
            await this.prisma.counseling.update({ where: { id }, data: { isActive: true } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to recover counseling');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'COUNSELING_RECOVERED', metadata: { id, name: counseling.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Counseling recovered, but failed to log audit for COUNSELING_RECOVERED');
        }

        return { message: 'Counseling recovered successfully' };
    }

    async getAll() {
        return this.prisma.counseling.findMany();
    }

    async getById(id: string) {
        const counseling = await this.prisma.counseling.findFirst({ where: { id } });
        if(!counseling) throw new NotFoundException('Counseling not found');

        return counseling;
    }
}
