import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard';
import { ErrorLogService } from './error-log.service';
import { AdminGuard } from 'src/user/guard/admin.guard';

@UseGuards(AdminGuard)
@UseGuards(JwtGuard)
@Controller('error-logs')
export class ErrorLogController {
  constructor(private readonly errorLogService: ErrorLogService) {}

  @Get()
  findAll() {
    return this.errorLogService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.errorLogService.findOne(id);
  }
}
