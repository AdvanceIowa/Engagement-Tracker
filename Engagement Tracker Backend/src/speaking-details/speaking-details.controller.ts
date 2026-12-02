import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { SpeakingDetailsService } from './speaking-details.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { SpeakingDetailsDto } from './dto/speaking-details.dto';
import type { Request } from 'express';
import { JwtGuard } from 'src/auth/guard/jwt.guard';

@UseGuards(JwtGuard)
@Controller('speaking-details')
export class SpeakingDetailsController {
    constructor(private speakingDetailsService: SpeakingDetailsService) {}

    @Post()
    create(@GetUser() user, @Body() dto: SpeakingDetailsDto, @Req() req: Request) {
        return this.speakingDetailsService.create(user, dto, req);
    }

    @Patch(':id')
    update(@GetUser() user, @Body() dto: SpeakingDetailsDto, @Req() req: Request, @Param('id') id: string) {
        return this.speakingDetailsService.update(user, id, dto, req);
    }

    @Delete('delete/:id')
    delete(@GetUser() user, @Req() req: Request, @Param('id') id: string) {
        return this.speakingDetailsService.delete(user, id, req);
    }

    @Get()
    getAll() {
        return this.speakingDetailsService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.speakingDetailsService.getById(id);
    }
}
