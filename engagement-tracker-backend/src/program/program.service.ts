import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Program, User } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { Request } from 'express';
import { ProgramDto } from './dto/program.dto';

@Injectable()
export class ProgramService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async add(user: User, dto: ProgramDto, req: Request) {
        const existingProgram = await this.prisma.program.findFirst({ where: { name: dto.name } });
        if(existingProgram) throw new ConflictException('Program already exists');

        let program: Program;
        try {
            program = await this.prisma.program.create({
                data: {
                    name: dto.name,
                },
            });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Program name already exists');
            throw new InternalServerErrorException('Failed to create program');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'PROGRAM_CREATED', after: { name: program.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            return { message: 'Program created successfully'};
        }
        return { message: 'Program created successfully'};
    }

    async update(user: User, id: string, dto: ProgramDto, req: Request) {
        const program = await this.prisma.program.findFirst({ where: { id } });
        if(!program) throw new NotFoundException('Program not found');

        let updatedProgram: Program;
        try {
            updatedProgram = await this.prisma.program.update({
                where: { id },
                data: {
                    name: dto.name,
                },
            });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Program name already exists');
            throw new InternalServerErrorException('Failed to update program');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'PROGRAM_UPDATED', before: { name: program.name }, after: { name: updatedProgram.name }, ipAddress: req.ip, userAgent: req.get('User-Agent'), metadata: { id: program.id, updatedName: dto.name } });
        } catch (error: any) {
            console.error('Failed to log audit for PROGRAM_UPDATED', error);
        }

        return { message: 'Program updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const program = await this.prisma.program.findFirst({ where: { id } });
        if(!program) throw new NotFoundException('Program not found');
        if(program.isActive === false) throw new ConflictException('Program is already deleted');

        try {
            await this.prisma.program.update({ where: { id }, data: { isActive: false } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete program');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'PROGRAM_DELETED', metadata: { id, name: program.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error: any) {
            console.error('Failed to log audit for PROGRAM_DELETED', error);
        }

        return { message: 'Program deleted successfully' };
    }

    async recover(user: User, id: string, req: Request) {
        const program = await this.prisma.program.findFirst({ where: { id } });
        if(!program) throw new NotFoundException('Program not found');
        if(program.isActive === true) throw new ConflictException('Program is already active');
        
        try {
            await this.prisma.program.update({ where: { id }, data: { isActive: true } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to recover program');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'PROGRAM_RECOVERED', metadata: { id, name: program.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error: any) {
            console.error('Failed to log audit for PROGRAM_RECOVERED', error);
        }

        return { message: 'Program recovered successfully' };
    }

    async getAll() {
        return this.prisma.program.findMany();
    }

    async getById(id: string) {
        const program = await this.prisma.program.findFirst({ where: { id } });
        if(!program) throw new NotFoundException('Program not found');
        
        return program;
    }
}
