import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CategoryField, User } from '../../generated/prisma/client';
import type { Request } from 'express';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { CategoryFieldDto } from './dto/category-field.dto';

@Injectable()
export class CategoryFieldService {
    constructor(private prisma: PrismaService, private audit: AuditService) {}

    async create(user: User, categoryId: string, dto: CategoryFieldDto, req: Request) {
        const category = await this.prisma.category.findFirst({ where: { id: categoryId } });
        if(!category) throw new NotFoundException('Category not found');

        let categoryField: CategoryField;
        try {
            categoryField = await this.prisma.categoryField.create({ data: { ...dto, categoryId } });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Field key already exists for this category');
            throw new InternalServerErrorException('Failed to create category field');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_FIELD_CREATED', after: categoryField, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category field created, but failed to log audit for CATEGORY_FIELD_CREATED');
        }

        return { message: 'Category field created successfully' };
    }

    async update(user: User, categoryId: string, id: string, dto: CategoryFieldDto, req: Request) {
        const categoryField = await this.prisma.categoryField.findFirst({ where: { id, categoryId } });
        if(!categoryField) throw new NotFoundException('Category field not found');

        let updatedCategoryField: CategoryField;
        try {
            updatedCategoryField = await this.prisma.categoryField.update({ where: { id }, data: dto });
        } catch (error: any) {
            if(error.code === 'P2002') throw new ConflictException('Field key already exists for this category');
            throw new InternalServerErrorException('Failed to update category field');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_FIELD_UPDATED', before: categoryField, after: updatedCategoryField, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category field updated, but failed to log audit for CATEGORY_FIELD_UPDATED');
        }

        return { message: 'Category field updated successfully' };
    }

    async delete(user: User, categoryId: string, id: string, req: Request) {
        const categoryField = await this.prisma.categoryField.findFirst({ where: { id, categoryId } });
        if(!categoryField) throw new NotFoundException('Category field not found');

        try {
            await this.prisma.categoryField.delete({ where: { id } });
        } catch (error) {
            throw new InternalServerErrorException('Failed to delete category field');
        }

        try {
            await this.audit.log({ actorId: user.id, action: 'CATEGORY_FIELD_DELETED', before: categoryField, ipAddress: req.ip, userAgent: req.get('User-Agent') });
        } catch (error) {
            throw new InternalServerErrorException('Category field deleted, but failed to log audit for CATEGORY_FIELD_DELETED');
        }

        return { message: 'Category field deleted successfully' };
    }

    async getAllForCategory(categoryId: string) {
        return this.prisma.categoryField.findMany({ where: { categoryId }, orderBy: { order: 'asc' } });
    }
}
