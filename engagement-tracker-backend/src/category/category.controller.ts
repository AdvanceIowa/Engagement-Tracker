import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { CategoryService } from './category.service';
import { CategoryDto } from './dto/category.dto';
import type { Request } from 'express';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('categories')
export class CategoryController {
    constructor(private categoryService: CategoryService) {}

    @Post()
    add(@GetUser() user: User, @Body() dto: CategoryDto, @Req() req: Request) {
        return this.categoryService.add(user, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user: User, @Param('id') id: string, @Body() dto: CategoryDto, @Req() req: Request) {
        return this.categoryService.update(user, id, dto, req);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.categoryService.delete(user, id, req);
    }

    @Put('recover/:id')
    recover(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.categoryService.recover(user, id, req);
    }

    @Get()
    getAll() {
        return this.categoryService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.categoryService.getById(id);
    }
}
