import { BadRequestException, Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtGuard } from 'src/auth/guard';
import { ReportService } from './report.service';
import { reportFilename, toPdf, toXlsx } from './report.exporter';
import { REPORT_IDS, type ReportId } from './report.types';

function parseYear(raw?: string) {
  if (raw === undefined || raw === '') return undefined;
  const n = Number(raw);
  if (!Number.isInteger(n)) throw new BadRequestException('year must be an integer');
  return n;
}

function parseId(raw: string): ReportId {
  if (!(REPORT_IDS as readonly string[]).includes(raw)) throw new BadRequestException('Unknown report');
  return raw as ReportId;
}

@UseGuards(JwtGuard)
@Controller('reports')
export class ReportController {
  constructor(private reportService: ReportService) {}

  @Get('summary')
  summary(@Query('year') year?: string) {
    return this.reportService.summary(parseYear(year));
  }

  @Get(':id')
  get(@Param('id') id: string, @Query('year') year?: string) {
    return this.reportService.build(parseId(id), parseYear(year));
  }

  @Get(':id/download')
  async download(
    @Param('id') id: string,
    @Query('year') year: string | undefined,
    @Query('format') format: string | undefined,
    @Res() res: Response,
  ) {
    if (format !== 'xlsx' && format !== 'pdf') throw new BadRequestException('format must be xlsx or pdf');
    const report = await this.reportService.build(parseId(id), parseYear(year));
    const buffer = format === 'xlsx' ? await toXlsx(report) : await toPdf(report);
    const name = reportFilename(report, format);

    res.set({
      'Content-Type': format === 'xlsx' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      'Content-Length': buffer.length,
      'X-Filename': encodeURIComponent(name),
    });
    res.end(buffer);
  }
}
