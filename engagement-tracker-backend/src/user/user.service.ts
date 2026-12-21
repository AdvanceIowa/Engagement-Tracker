import { BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto, UpdateUserDto, UserDto } from './dto/user.dto';
import { randomBytes } from "crypto";
import { EmailService } from '../email/email.service';
import { Prisma } from '../../generated/prisma/client';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class UserService {
    constructor(private prisma: PrismaService, private email: EmailService, private audit: AuditService) {}

    async addUser(dto: UserDto) {
        try {
            await this.assertEmailAvailable(dto.email);
            

            const user = await this.prisma.user.create({ data: { email: dto.email, firstName: dto.firstName, lastName: dto.lastName, password: null, role: dto.role } });
            await this.generateToken(user.id, user.email, user.firstName, user.lastName);
            await this.audit.log({
                action: 'USER_CREATED',
                actorId: user.id,
                metadata: { userId: user.id, userEmail: user.email },
                after: user
            });
            return { message: "User created successfully" }
        } catch (error) {
           if (error instanceof BadRequestException || error instanceof ConflictException) throw error;
           throw new InternalServerErrorException("An unexpected error occurred during user creation");
        }
    }
    
    /** Emails are unique regardless of case, and deactivated accounts keep their email reserved. */
    private async assertEmailAvailable(email: string, excludeId?: string) {
        // `deletedAt: undefined` keeps deactivated users in the search (see PrismaModule soft-delete filter).
        const existing = await this.prisma.user.findFirst({
            where: { email: { equals: email, mode: 'insensitive' }, deletedAt: undefined, ...(excludeId && { id: { not: excludeId } }) },
        });
        if (!existing) return;
        throw new ConflictException(
            existing.deletedAt
                ? "A deactivated user already has this email. Restore that account instead of creating a new one."
                : "A user with this email already exists.",
        );
    }

    async findAll() {
        const users = await this.prisma.user.findMany({ omit: { password: true }, where: { deletedAt: undefined } });
        return users;
    }

    async updateProfile(id: string, dto: UpdateProfileDto) {
        if (dto.firstName === undefined && dto.lastName === undefined) throw new BadRequestException("At least 1 field is required");

        const user = await this.prisma.user.findFirst({ where: { id } });
        if(!user) throw new NotFoundException("User not found");

        const data = { firstName: dto.firstName ?? user.firstName, lastName: dto.lastName ?? user.lastName };
        if (data.firstName === user.firstName && data.lastName === user.lastName) throw new BadRequestException("No updates to make");

        await this.prisma.user.update({ where: { id }, data });
        await this.audit.log({
            action: 'USER_UPDATED',
            actorId: id,
            metadata: { userId: id, userEmail: user.email, self: true },
            before: { firstName: user.firstName, lastName: user.lastName },
            after: data
        });
        return { message: "Profile updated successfully", firstName: data.firstName, lastName: data.lastName };
    }

    async update(id: string, dto: UpdateUserDto, actorId?: string) {
        if (dto.firstName === undefined && dto.lastName === undefined && dto.email === undefined && dto.role === undefined) throw new BadRequestException("At least 1 field is required");

        const user = await this.prisma.user.findFirst({ where: { id } });
        if(!user) throw new NotFoundException("User not found");

        if (dto.firstName === user.firstName && dto.lastName === user.lastName && dto.email === user.email && dto.role === user.role) throw new BadRequestException("No updates to make");
        if (actorId === id && dto.role !== undefined && dto.role !== user.role) throw new ForbiddenException("You cannot change your own role");
        if (dto.email !== undefined && dto.email.toLowerCase() !== user.email.toLowerCase()) {
            await this.assertEmailAvailable(dto.email, id);
        }

        await this.prisma.user.update({ where: { id }, data: { ...dto }  })
        await this.audit.log({
            action: 'USER_UPDATED',
            actorId: actorId ?? user.id,
            metadata: { userId: user.id, userEmail: user.email },
            before: user,
            after: { ...user, ...dto }
        });
        return { message: "User updated successfully" }
    }
 
    async delete(id: string, actorId?: string) {
        if (actorId === id) throw new ForbiddenException("You cannot deactivate your own account");
        const user = await this.prisma.user.findFirst({ where: { id } });
        if(!user) throw new NotFoundException("User not found");
        if(user.deletedAt) throw new BadRequestException("User already deleted");
        try {
            await this.prisma.user.update({ where: { id }, data: { deletedAt: new Date() }});
            await this.audit.log({
                action: 'USER_DELETED',
                actorId: actorId ?? user.id,
                metadata: { userId: user?.id, userEmail: user?.email },
            });
            return { message: "User deleted successfully" };
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException('Failed to delete user');
        }
    }

    async recover(id: string) {
        const user = await this.prisma.user.findFirst({ where: { id, deletedAt: undefined } });
        if(!user) throw new NotFoundException("User not found");
        if(!user.deletedAt) throw new BadRequestException("User is not deleted");

        try {
            await this.prisma.user.update({ where: { id }, data: { deletedAt: null }});
            await this.audit.log({
                action: 'USER_RECOVERED',
                actorId: id,
                metadata: { userId: id, userEmail: user.email },
            });
            return { message: "User recovered successfully" };
        } catch (error) {
            console.error(error)
            throw new InternalServerErrorException('Failed to recover user');
        }
    }

    async generateToken(userId: string, email: string, firstName: string, lastName: string) {
        const token = randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

        await this.prisma.invitationToken.upsert({ where: { userId }, update: { token, expiresAt  }, create: { userId, token, expiresAt } });
        await this.email.sendInvitationEmail(email, firstName, lastName, token)
    }
}
