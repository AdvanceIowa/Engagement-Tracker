import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { JwtGuard } from '../auth/guard';
import { FacultyService } from './faculty.service';
import { FacultyDto, UpdateFacultyDto } from './dto/faculty.dto';

@UseGuards(JwtGuard)
@Controller('faculty')
export class FacultyController {
    constructor(private facultyService: FacultyService) {}

    @Post()
    create(@Body() dto: FacultyDto, @GetUser() user: User, @Req() req: Request) {
        return this.facultyService.create(user, dto, req);
    }

    @Get()
    findAll() {
        return this.facultyService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.facultyService.findOne(id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateFacultyDto, @GetUser() user: User, @Req() req: Request) {
        return this.facultyService.update(user, id, dto, req);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.facultyService.delete(user, id, req);
    }

    @Put('restore/:id')
    restore(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.facultyService.restore(user, id, req);
    }
}
