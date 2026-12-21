import { Injectable, NotFoundException } from '@nestjs/common';
import { Request } from 'express';
import type { User } from '../../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { OrganizationDto } from './dto/organization.dto';

@Injectable()
export class OrganizationService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async create(dto: OrganizationDto, user: User, req?: Request) {
            try {
                const createdOrganization = await this.prisma.organization.create({
                data: {
                    name: dto.name,
                    website: dto.website,
                    industryId: dto.industryId,
                    phone: dto.phone,
                    address: dto.address,
                    city: dto.city,
                    state: dto.state,
                    zipCode: dto.zipCode,
                    county: dto.county,
                    notes: dto.notes,
                },
            });

            await this.audit.log({
                action: 'ORGANIZATION_CREATED',
                actorId: user.id,
                metadata: { organizationId: createdOrganization.id, organizationName: createdOrganization.name },
                after: createdOrganization,
                ipAddress: req?.ip,
                userAgent: req?.get('user-agent')
            });
        return { message: "Organization created successfully" }
        } catch (error) {
            throw new Error("Failed to create organization");
        }
    }

    async findAll() {
        // `deletedAt: undefined` keeps the key present (satisfying the soft-delete
        // extension's `'deletedAt' in where` check) without adding a real filter,
        // so both active and deactivated organizations come back.
        return await this.prisma.organization.findMany({ where: { deletedAt: undefined } });
    }

    async findOne(id: string) {
        return await this.prisma.organization.findUnique({ where: { id } });
    }

    async update(id: string, dto: OrganizationDto, user: User, req?: Request) {
        try {
            const beforeOrganization = await this.prisma.organization.findFirst({ where: { id } });
            if(!beforeOrganization) throw new NotFoundException("Organization not found");

            const updatedOrganization = await this.prisma.organization.update({
                where: { id },
                data: {
                    name: dto.name,
                    website: dto.website,
                    industryId: dto.industryId,
                    phone: dto.phone,
                    address: dto.address,
                    city: dto.city,
                    state: dto.state,
                    zipCode: dto.zipCode,
                    county: dto.county,
                    notes: dto.notes,
                },
            });

            await this.audit.log({
                action: 'ORGANIZATION_UPDATED',
                actorId: user.id,
                metadata: { organizationId: id, organizationName: beforeOrganization.name },
                before: beforeOrganization,
                after: updatedOrganization,
                ipAddress: req?.ip,
                userAgent: req?.get('user-agent')
            });

            return { message: "Organization updated successfully" }
        } catch (error) {
            throw new Error("Failed to update organization");
        }
    }

    async delete(user: User, id: string, req?: Request) {
        try {
            const organizationToDelete = await this.prisma.organization.findFirst({ where: { id } });
        if(!organizationToDelete) throw new NotFoundException("Organization not found");

        
        await this.prisma.organization.update({ where: { id }, data: { deletedAt: new Date() } });
        await this.audit.log({
            action: 'ORGANIZATION_DELETED',
            actorId: user.id,
            ipAddress: req?.ip,
            userAgent: req?.get('user-agent'),
            metadata: { organizationId: id, organizationName: organizationToDelete.name }
        });

        return { message: "Organization deleted successfully" }
        } catch (error) {
            throw new Error("Failed to delete organization");
        }
    }

    async restore(user: User, id: string, req?: Request) {
        const organizationToRestore = await this.prisma.organization.findFirst({ where: { id, deletedAt: { not: null } } });
        if(!organizationToRestore) throw new NotFoundException("Organization not found");
        try {
            await this.prisma.organization.update({ where: { id }, data: { deletedAt: null } });
            await this.audit.log({
                action: 'ORGANIZATION_RESTORED',
                actorId: user.id,
                ipAddress: req?.ip,
                userAgent: req?.get('user-agent'),
                metadata: { organizationId: id, organizationName: organizationToRestore.name }
        });
        } catch (error) {
            throw new Error("Failed to restore organization, try again later");
        }

        return { message: "Organization restored successfully" }
    }
}
