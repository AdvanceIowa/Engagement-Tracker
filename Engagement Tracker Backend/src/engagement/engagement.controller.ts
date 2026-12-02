import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { EngagementService } from './engagement.service';
import { GetUser } from 'src/auth/decorator/get-user.decorator';
import { EngagementDto } from './dto/engagement.dto';
import type { Request } from 'express';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { FilesInterceptor } from '@nestjs/platform-express';

const MAX_ATTACHMENT_SIZE_BYTES = 15 * 1024 * 1024;

@UseGuards(JwtGuard)
@Controller('engagements')
export class EngagementController {
    constructor(private engagementService: EngagementService) {}

    @Post()
    @UseInterceptors(FilesInterceptor('files', 10, { limits: { fileSize: MAX_ATTACHMENT_SIZE_BYTES } }))
    create(@GetUser() user, @Body() dto: EngagementDto, @Req() req: Request, @UploadedFiles() files: Express.Multer.File[]) {
        return this.engagementService.create(user, dto, req, files);
    }

    @Patch(':id')
    @UseInterceptors(FilesInterceptor('files', 10, { limits: { fileSize: MAX_ATTACHMENT_SIZE_BYTES } }))
    update(@GetUser() user, @Body() dto: EngagementDto, @Req() req: Request, @Param('id') id: string, @UploadedFiles() files: Express.Multer.File[]) {
        return this.engagementService.update(user, id, dto, req, files);
    }

    @Put('recover/:id')
    recover(@GetUser() user, @Req() req: Request, @Param('id') id: string) {
        return this.engagementService.recover(user, id, req);
    }

    @Delete('delete/:id')
    delete(@GetUser() user, @Req() req: Request, @Param('id') id: string) {
        return this.engagementService.delete(user, id, req);
    }

    @Get()
    getAll() {
        return this.engagementService.getAll();
    }

    @Get(':id')
    getById(@Param('id') id: string) {
        return this.engagementService.getById(id);
    }
}
