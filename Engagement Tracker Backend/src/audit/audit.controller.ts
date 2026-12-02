import { Controller, Param, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { Get } from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { AdminGuard } from 'src/user/guard/admin.guard';

@UseGuards(AdminGuard)
@UseGuards(JwtGuard)
@Controller('audits')
export class AuditController {
    constructor(private auditService: AuditService) {}

    @Get()
    findAll() {
        return this.auditService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.auditService.findOne(id);
    }
}