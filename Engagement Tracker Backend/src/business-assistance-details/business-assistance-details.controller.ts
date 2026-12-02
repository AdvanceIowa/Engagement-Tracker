import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { BusinessAssistanceDetailsService } from './business-assistance-details.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { BusinessAssistanceDetailsDto } from './dto/business-assistance-details.dto';
import type { Request } from 'express';
import { JwtGuard } from 'src/auth/guard/jwt.guard';

@UseGuards(JwtGuard)
@Controller('business-assistance-details')
export class BusinessAssistanceDetailsController {
    constructor(private businessAssistanceDetailsService: BusinessAssistanceDetailsService) {}

    @Post()
    create(@GetUser() user, @Body() dto: BusinessAssistanceDetailsDto, @Req() req: Request) {
        return this.businessAssistanceDetailsService.create(user, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user, @Body() dto: BusinessAssistanceDetailsDto, @Req() req: Request, @Param('id') id: string) {
        return this.businessAssistanceDetailsService.update(user, id, dto, req);
    }

    @Delete('delete/:id')
    delete(@GetUser() user, @Req() req: Request, @Param('id') id: string) {
        return this.businessAssistanceDetailsService.delete(user, id, req);
    }

    @Get()
    getAll() {
        return this.businessAssistanceDetailsService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.businessAssistanceDetailsService.getById(id);
    }
}
