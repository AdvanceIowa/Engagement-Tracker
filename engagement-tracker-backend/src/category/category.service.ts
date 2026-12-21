import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Category, User } from '../../generated/prisma/client';
import type { Request } from 'express';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { CategoryDto } from './dto/category.dto';

@Injectable()
export class CategoryService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async add(user: User, dto: CategoryDto, req: Request) {
        const existingCategory = await this.prisma.category.findFirst({ where: { OR: [{ key: dto.key }, { name: dto.name }] } });
        if(existingCategory) throw new ConflictException('Category already exists');

        let category: Category;
        try {
            category = await this.prisma.category.create({
                data: { key: dto.key, name: dto.name, description: dto.description },
            });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Category key or name already exists');
            throw new InternalServerErrorException('Failed to create category');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_CREATED', after: category, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category created, but failed to log audit for CATEGORY_CREATED');
        }

        return { message: 'Category created successfully', id: category.id };
    }

    async update(user: User, id: string, dto: CategoryDto, req: Request) {
        const category = await this.prisma.category.findFirst({ where: { id } });
        if(!category) throw new NotFoundException('Category not found');

        let updatedCategory: Category;
        try {
            updatedCategory = await this.prisma.category.update({
                where: { id },
                data: { key: dto.key, name: dto.name, description: dto.description },
            });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Category key or name already exists');
            throw new InternalServerErrorException('Failed to update category');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_UPDATED', before: category, after: updatedCategory, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category updated, but failed to log audit for CATEGORY_UPDATED');
        }

        return { message: 'Category updated successfully' };
    }

    async delete(user: User, id: string, req: Request) {
        const category = await this.prisma.category.findFirst({ where: { id } });
        if(!category) throw new NotFoundException('Category not found');
        if(category.isActive === false) throw new ConflictException('Category is already deleted');

        try {
            await this.prisma.category.update({ where: { id }, data: { isActive: false } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete category');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_DELETED', metadata: { id, name: category.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category deleted, but failed to log audit for CATEGORY_DELETED');
        }

        return { message: 'Category deleted successfully' };
    }

    async recover(user: User, id: string, req: Request) {
        const category = await this.prisma.category.findFirst({ where: { id } });
        if(!category) throw new NotFoundException('Category not found');
        if(category.isActive === true) throw new ConflictException('Category is already active');

        try {
            await this.prisma.category.update({ where: { id }, data: { isActive: true } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to recover category');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_RECOVERED', metadata: { id, name: category.name }, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category recovered, but failed to log audit for CATEGORY_RECOVERED');
        }

        return { message: 'Category recovered successfully' };
    }

    async getAll() {
        return this.prisma.category.findMany({ include: { fields: true } });
    }

    async getById(id: string) {
        const category = await this.prisma.category.findFirst({ where: { id }, include: { fields: true } });
        if(!category) throw new NotFoundException('Category not found');
        return category;
    }
}
