import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { CounselingService } from './counseling.service';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { CounselingDto } from './dto/counseling.dto';
import type { Request } from 'express';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('counselings')
export class CounselingController {
    constructor(private counselingService: CounselingService) {}

    @Post()
    add(@GetUser() user: User, @Body() dto: CounselingDto, @Req() req: Request) {
        return this.counselingService.add(user, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user: User, @Param('id') id: string, @Body() dto: CounselingDto, @Req() req: Request) {
        return this.counselingService.update(user, id, dto, req);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.counselingService.delete(user, id, req);
    }

    @Put('recover/:id')
    recover(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.counselingService.recover(user, id, req);
    }

    @Get()
    getAll() {
        return this.counselingService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.counselingService.getById(id);
    }

}
