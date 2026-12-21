import { Controller, Delete, Param, Patch, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ContactService } from './contact.service';
import { GetUser } from '../auth/decorator';
import type { User } from '../../generated/prisma/client';
import { ContactDto } from './dto/contact.dto';
import { JwtGuard } from '../auth/guard';

@UseGuards(JwtGuard)
@Controller('contacts')
export class ContactController {
    constructor(private contactService: ContactService) {}

    @Post()
    create(@GetUser() user: User, @Body() dto: ContactDto) {
        return this.contactService.add(user, dto);
    }

    @Patch(':id')
    update(@GetUser() user: User, @Param('id') id: string, @Body() dto: ContactDto) {
        return this.contactService.update(user, id, dto);
    }

    @Delete(':id')
    delete(@GetUser() user: User, @Param('id') id: string) {
        return this.contactService.delete(user, id);
    }

    @Patch(':id/recover')
    recover(@GetUser() user: User, @Param('id') id: string) {
        return this.contactService.recover(user, id);
    }

    @Get()
    getAll() {
        return this.contactService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.contactService.getById(id);
    }
}
