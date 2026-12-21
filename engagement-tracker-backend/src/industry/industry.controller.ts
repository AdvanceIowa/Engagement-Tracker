import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { IndustryService } from './industry.service';
import { IndustryDto } from './dto/industry.dto';
import type { Request } from 'express';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('industries')
export class IndustryController {
    constructor(private industryService: IndustryService) {}

    @Post()
    add(@GetUser() user: User, @Body() dto: IndustryDto, @Req() req: Request) {
        return this.industryService.add(user, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user: User, @Param('id') id: string, @Body() dto: IndustryDto, @Req() req: Request) {
        return this.industryService.update(user, id, dto, req);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.industryService.delete(user, id, req);
    }

    @Put('recover/:id')
    recover(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.industryService.recover(user, id, req);
    }

    @Get()
    getAll() {
        return this.industryService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.industryService.getById(id);
    }
}
