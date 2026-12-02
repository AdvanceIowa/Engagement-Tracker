import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { OrganizationalDetailsService } from './organizational-details.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { OrganizationalDetailsDto } from './dto/organizational-details.dto';
import type { Request } from 'express';
import { JwtGuard } from 'src/auth/guard/jwt.guard';

@UseGuards(JwtGuard)
@Controller('organizational-details')
export class OrganizationalDetailsController {
    constructor(private organizationalDetailsService: OrganizationalDetailsService) {}

    @Post()
    create(@GetUser() user, @Body() dto: OrganizationalDetailsDto, @Req() req: Request) {
        return this.organizationalDetailsService.create(user, dto, req);
    }

    @Delete('delete/:id')
    delete(@GetUser() user, @Req() req: Request, @Param('id') id: string) {
        return this.organizationalDetailsService.delete(user, id, req);
    }

    @Get()
    getAll() {
        return this.organizationalDetailsService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.organizationalDetailsService.getById(id);
    }
}
