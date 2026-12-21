import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { ContactDto } from './dto/contact.dto';
import { Contact, User } from '../../generated/prisma/client';

@Injectable()
export class ContactService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    /**
     * A contact is unique by email (across all contacts) and by first + last name within an organization.
     * Comparisons ignore case, and deactivated contacts still count so they get restored instead of duplicated.
     */
    private async assertUnique(dto: ContactDto, excludeId?: string) {
        const notSelf = excludeId ? { id: { not: excludeId } } : {};
        const insensitive = (value: string) => ({ equals: value, mode: 'insensitive' as const });

        if (dto.email) {
            const sameEmail = await this.prisma.contact.findFirst({
                where: { email: insensitive(dto.email), deletedAt: undefined, ...notSelf },
                include: { organization: { select: { name: true } } },
            });
            if (sameEmail) {
                throw new ConflictException(
                    `${sameEmail.firstName} ${sameEmail.lastName} (${sameEmail.organization.name}) already uses this email${sameEmail.deletedAt ? ' and is deactivated. Restore that contact instead' : ''}.`,
                );
            }
        }

        const sameName = await this.prisma.contact.findFirst({
            where: {
                organizationId: dto.organizationId,
                firstName: insensitive(dto.firstName),
                lastName: insensitive(dto.lastName),
                deletedAt: undefined,
                ...notSelf,
            },
        });
        if (sameName) {
            throw new ConflictException(
                `${sameName.firstName} ${sameName.lastName} already exists in this organization${sameName.deletedAt ? ' and is deactivated. Restore that contact instead' : ''}.`,
            );
        }
    }

    async add(user: User, dto: ContactDto) {
        const organization = await this.prisma.organization.findFirst({ where: { id: dto.organizationId } });
        if(!organization) throw new NotFoundException("Organization not found");
        await this.assertUnique(dto);
        let contact: Contact;

        try {
            contact = await this.prisma.contact.create({ data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to create contact');
        }
        await this.audit.log({ action: "CONTACT_CREATED", actorId: user.id, after: contact, metadata: { organizationId: dto.organizationId, firstName: dto.firstName, lastName: dto.lastName } });

        return { message: 'Contact created successfully' };
    }

    async update(user: User, id: string, dto: ContactDto) {
        const contact = await this.prisma.contact.findFirst({ where: { id } });
        if(!contact) throw new NotFoundException("Contact not found");
        await this.assertUnique(dto, id);
        let updatedContact: Contact;

        try {
            updatedContact = await this.prisma.contact.update({ where: { id }, data: dto });
        } catch (error) {
            throw new InternalServerErrorException('Failed to update contact');
        }
        await this.audit.log({ action: "CONTACT_UPDATED", actorId: user.id, before: contact, after: updatedContact, metadata: { organizationId: dto.organizationId, firstName: dto.firstName, lastName: dto.lastName } });

        return { message: 'Contact updated successfully' };
    }

    async delete(user: User, id: string) {
        const contact = await this.prisma.contact.findFirst({ where: { id } });
        if(!contact) throw new NotFoundException("Contact not found");
        try {
            await this.prisma.contact.update({ where: { id }, data: { deletedAt: new Date() } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete contact');
        }
        await this.audit.log({ action: "CONTACT_DELETED", actorId: user.id, before: contact, metadata: { organizationId: contact.organizationId, firstName: contact.firstName, lastName: contact.lastName } });

        return { message: 'Contact deleted successfully' };
    }

    async recover(user: User, id: string) {
        const contact = await this.prisma.contact.findFirst({ where: { id, deletedAt: { not: null } } });
        if(!contact) throw new NotFoundException("Contact not found");
        
        try {
            await this.prisma.contact.update({ where: { id }, data: { deletedAt: null } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to recover contact');
        }
        await this.audit.log({ action: "CONTACT_RECOVERED", actorId: user.id, after: contact, metadata: { organizationId: contact.organizationId, firstName: contact.firstName, lastName: contact.lastName } });

        return { message: 'Contact recovered successfully' };
    }

    async getAll() {
        // `deletedAt: undefined` keeps the key present (satisfying the soft-delete
        // extension's `'deletedAt' in where` check) without adding a real filter,
        // so both active and deactivated contacts come back, matching how
        // Users and Organizations are listed.
        return await this.prisma.contact.findMany({
            where: { deletedAt: undefined },
            include: { organization: { select: { id: true, name: true } } },
        });
    }

    async getById(id: string) {
        const contact = await this.prisma.contact.findFirst({
            where: { id, deletedAt: undefined },
            include: { organization: { select: { id: true, name: true } } },
        });
        if(!contact) throw new NotFoundException("Contact not found");
        return contact;
    }
}