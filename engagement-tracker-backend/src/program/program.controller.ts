import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { ProgramService } from './program.service';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { ProgramDto } from './dto/program.dto';
import type { Request } from 'express';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('programs')
export class ProgramController {
    constructor(private programService: ProgramService) {}

    @Post()
    add(@GetUser() user: User, @Body() dto: ProgramDto, @Req() req: Request) {
        return this.programService.add(user, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user: User, @Param('id') id: string, @Body() dto: ProgramDto, @Req() req: Request) {
        return this.programService.update(user, id, dto, req);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.programService.delete(user, id, req);
    }

    @Put('recover/:id')
    recover(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.programService.recover(user, id, req);
    }

    @Get()
    getAll() {
        return this.programService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.programService.getById(id);
    }

}
