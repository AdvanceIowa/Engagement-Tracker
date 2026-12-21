import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import type { User } from '../../generated/prisma/client';
import { GetUser } from '../auth/decorator';
import { OrganizationService } from './organization.service';
import { OrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('organizations')
export class OrganizationController {
    constructor(private organizationService: OrganizationService) {}

    @Post()
    create(@Body() dto: OrganizationDto, @GetUser() user: User, @Req() req: Request) {
        return this.organizationService.create(dto, user, req)
    }

    @Get()
    findAll() {
        return this.organizationService.findAll()
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.organizationService.findOne(id)
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto, @GetUser() user: User, @Req() req: Request) {
        return this.organizationService.update(id, dto, user, req)
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.organizationService.delete(user, id, req)
    }

    @Put('restore/:id')
    restore(@GetUser() user: User, @Param('id') id: string, @Req() req: Request) {
        return this.organizationService.restore(user, id, req)
    }
}
