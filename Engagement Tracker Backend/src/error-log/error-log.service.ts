import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { ErrorLog, ErrorLogDocument } from './mongodb/error-log.schema';

@Injectable()
export class ErrorLogService {
  private readonly logger = new Logger(ErrorLogService.name);

  constructor(@InjectModel(ErrorLog.name) private errorLogModel: Model<ErrorLogDocument>) {}

  async log(data: Partial<ErrorLog>) {
    try {
      await this.errorLogModel.create(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown MongoDB logging error';
      this.logger.error(`Failed to save error log: ${message}`);
    }
  }

  async findAll() {
    return this.errorLogModel.find().sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('Invalid error log id');

    const errorLog = await this.errorLogModel.findById(id);
    if (!errorLog) throw new NotFoundException('Error log not found');

    return errorLog;
  }
}
