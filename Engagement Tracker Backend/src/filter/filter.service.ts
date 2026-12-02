import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuditService } from 'src/audit/audit.service';
import { AuditFilterDto, CategoryFilterDto, ContactFilterDto, FilterDto, IndustryFilterDto, OrganizationFilterDto, ProgramFilterDto, UserFilterDto } from './dto';

@Injectable()
export class FilterService {
    constructor(private prismaService: PrismaService, private auditService: AuditService) {}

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

    async filterEngagements(filters: FilterDto) {
        const where: any = { deletedAt: null };

        if (filters.programId) where.programs = { some: { id: filters.programId } };
        if (filters.categoryId) where.categoryId = filters.categoryId;
        if (filters.status) where.status = filters.status;
        if (filters.organizationId) where.organizationId = filters.organizationId;
        if (filters.contactId) where.contacts = { some: { id: filters.contactId } };
        if (filters.createdById) where.createdById = filters.createdById;

        if (filters.venueCounty) where.venueCounty = { equals: filters.venueCounty, mode: 'insensitive' };
        if (filters.venueState) where.venueState = { equals: filters.venueState, mode: 'insensitive' };
        if (filters.venueCity) where.venueCity = { equals: filters.venueCity, mode: 'insensitive' };

        if (filters.dateFrom || filters.dateTo) {
            where.date = {};
            if (filters.dateFrom) where.date.gte = filters.dateFrom;
            if (filters.dateTo) where.date.lte = filters.dateTo;
        }

        if (filters.search) {
            where.OR = [
                { notes: { contains: filters.search, mode: 'insensitive' } },
                { venueAddress: { contains: filters.search, mode: 'insensitive' } },
                { organization: { name: { contains: filters.search, mode: 'insensitive' } } },
                { contacts: { some: { firstName: { contains: filters.search, mode: 'insensitive' } } } },
                { contacts: { some: { lastName: { contains: filters.search, mode: 'insensitive' } } } },
            ];
        }

        const filteredEngagements = this.prismaService.engagement.findMany({
            where,
            orderBy: { date: 'desc' },
            include: this.include,
        });
        
        return filteredEngagements;
    }

    async filterContacts(filters: ContactFilterDto) {
        const where: any = {
            deletedAt: filters.isActive === undefined ? undefined : filters.isActive ? null : { not: null },
        };

        if (filters.organizationId) where.organizationId = filters.organizationId;

        if (filters.search) {
            where.OR = [
                { firstName: { contains: filters.search, mode: 'insensitive' } },
                { lastName: { contains: filters.search, mode: 'insensitive' } },
                { email: { contains: filters.search, mode: 'insensitive' } },
                { phone: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        return this.prismaService.contact.findMany({
            where,
            orderBy: { lastName: 'asc' },
            include: { organization: { select: { id: true, name: true } } },
        });
    }

    async filterOrganizations(filters: OrganizationFilterDto) {
        const where: any = {
            deletedAt: filters.isActive === undefined ? undefined : filters.isActive ? null : { not: null },
        };

        if (filters.industryId) where.industryId = filters.industryId;
        if (filters.state) where.state = { equals: filters.state, mode: 'insensitive' };
        if (filters.city) where.city = { equals: filters.city, mode: 'insensitive' };
        if (filters.county) where.county = { equals: filters.county, mode: 'insensitive' };

        if (filters.search) {
            where.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { notes: { contains: filters.search, mode: 'insensitive' } },
                { address: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        return this.prismaService.organization.findMany({
            where,
            orderBy: { name: 'asc' },
        });
    }

    async filterPrograms(filters: ProgramFilterDto) {
        const where: any = {};

        if (filters.isActive !== undefined) where.isActive = filters.isActive;
        if (filters.search) where.name = { contains: filters.search, mode: 'insensitive' };

        return this.prismaService.program.findMany({
            where,
            orderBy: { name: 'asc' },
        });
    }

    async filterIndustries(filters: IndustryFilterDto) {
        const where: any = {};

        if (filters.isActive !== undefined) where.isActive = filters.isActive;
        if (filters.search) where.name = { contains: filters.search, mode: 'insensitive' };

        return this.prismaService.industry.findMany({
            where,
            orderBy: { name: 'asc' },
        });
    }

    async filterCategories(filters: CategoryFilterDto) {
        const where: any = {};

        if (filters.isActive !== undefined) where.isActive = filters.isActive;
        if (filters.search) where.name = { contains: filters.search, mode: 'insensitive' };

        return this.prismaService.category.findMany({
            where,
            orderBy: { name: 'asc' },
        });
    }

    async filterAudits(filters: AuditFilterDto) {
        return this.auditService.filter(filters);
    }

    async filterUsers(filters: UserFilterDto) {
        const where: any = {
            deletedAt: filters.isActive === undefined ? undefined : filters.isActive ? null : { not: null },
        };

        if (filters.role) where.role = filters.role;

        if (filters.search) {
            where.OR = [
                { firstName: { contains: filters.search, mode: 'insensitive' } },
                { lastName: { contains: filters.search, mode: 'insensitive' } },
                { email: { contains: filters.search, mode: 'insensitive' } },
            ];
        }

        return this.prismaService.user.findMany({
            where,
            omit: { password: true },
            orderBy: { lastName: 'asc' },
        });
    }
}
