import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { CategoryFieldService } from './category-field.service';
import { CategoryFieldDto } from './dto/category-field.dto';
import type { Request } from 'express';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('categories/:categoryId/fields')
export class CategoryFieldController {
    constructor(private categoryFieldService: CategoryFieldService) {}

    @Post()
    create(@GetUser() user: User, @Param('categoryId') categoryId: string, @Body() dto: CategoryFieldDto, @Req() req: Request) {
        return this.categoryFieldService.create(user, categoryId, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user: User, @Param('categoryId') categoryId: string, @Param('id') id: string, @Body() dto: CategoryFieldDto, @Req() req: Request) {
        return this.categoryFieldService.update(user, categoryId, id, dto, req);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('categoryId') categoryId: string, @Param('id') id: string, @Req() req: Request) {
        return this.categoryFieldService.delete(user, categoryId, id, req);
    }

    @Get()
    getAllForCategory(@Param('categoryId') categoryId: string) {
        return this.categoryFieldService.getAllForCategory(categoryId);
    }
}
