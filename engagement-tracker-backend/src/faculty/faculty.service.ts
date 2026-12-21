import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Faculty, User } from '../../generated/prisma/client';
import type { Request } from 'express';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { FacultyDto } from './dto/faculty.dto';

@Injectable()
export class FacultyService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async create(user: User, dto: FacultyDto, req: Request) {
        let faculty: Faculty;
        try {
            faculty = await this.prisma.faculty.create({ data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create faculty');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'FACULTY_CREATED', after: faculty, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Faculty created, but failed to log audit for FACULTY_CREATED');
        }

        return { message: 'Faculty created successfully' };
    }

    async findAll() {
        return await this.prisma.faculty.findMany({ where: { deletedAt: undefined } });
    }

    async findOne(id: string) {
        const faculty = await this.prisma.faculty.findFirst({ where: { id } });
        if(!faculty) throw new NotFoundException('Faculty not found');
        return faculty;
    }

    async update(user: User, id: string, dto: FacultyDto, req: Request) {
        const faculty = await this.prisma.faculty.findFirst({ where: { id } });
        if(!faculty) throw new NotFoundException('Faculty not found');

        let updatedFaculty: Faculty;
        try {
            updatedFaculty = await this.prisma.faculty.update({ where: { id }, data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update faculty');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'FACULTY_UPDATED', before: faculty, after: updatedFaculty, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Faculty updated, but failed to log audit for FACULTY_UPDATED');
        }

        return { message: 'Faculty updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const faculty = await this.prisma.faculty.findFirst({ where: { id } });
        if(!faculty) throw new NotFoundException('Faculty not found');

        try {
            await this.prisma.faculty.update({ where: { id }, data: { deletedAt: new Date() } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete faculty');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'FACULTY_DELETED', before: faculty, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Faculty deleted, but failed to log audit for FACULTY_DELETED');
        }

        return { message: 'Faculty deleted successfully' };
    }

    async restore(user: User, id: string, req: Request) {
        const faculty = await this.prisma.faculty.findFirst({ where: { id, deletedAt: { not: null } } });
        if(!faculty) throw new NotFoundException('Faculty not found');

        try {
            await this.prisma.faculty.update({ where: { id }, data: { deletedAt: null } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to restore faculty');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'FACULTY_RESTORED', after: faculty, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Faculty restored, but failed to log audit for FACULTY_RESTORED');
        }

        return { message: 'Faculty restored successfully' };
    }
}
