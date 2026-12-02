import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { ErrorLogService } from './error-log.service';
import { ErrorLogFilter } from './error-log.filter';
import { ErrorLog, ErrorLogSchema } from './mongodb/error-log.schema';
import { ErrorLogController } from './error-log.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ErrorLog.name, schema: ErrorLogSchema },
    ]),
  ],
  controllers: [ErrorLogController],
  providers: [
    ErrorLogService,
    {
      provide: APP_FILTER,
      useClass: ErrorLogFilter,
    },
  ],
  exports: [ErrorLogService],
})
export class ErrorLogModule {}
