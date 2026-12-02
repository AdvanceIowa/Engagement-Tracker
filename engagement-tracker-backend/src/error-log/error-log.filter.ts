import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorLogService } from './error-log.service';

type RequestWithUser = Request & {
  user?: {
    id?: string;
  };
};

@Catch()
export class ErrorLogFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorLogFilter.name);

  constructor(private readonly errorLogService: ErrorLogService) {}

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<RequestWithUser>();
    const response = ctx.getResponse<Response>();
    const statusCode = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : undefined;
    const error = exception instanceof Error ? exception : undefined;
    const message = this.getMessage(exception, exceptionResponse);

    this.logger.error(`${request.method} ${request.url} ${statusCode} - ${message}`, error?.stack);

    await this.errorLogService.log({
      actorId: request.user?.id,
      statusCode,
      method: request.method,
      path: request.url,
      name: error?.name,
      message,
      stack: error?.stack,
      response: this.normalizeResponse(exceptionResponse),
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });

    response.status(statusCode).json({
      statusCode,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private getMessage(exception: unknown, exceptionResponse: unknown) {
    if (typeof exceptionResponse === 'object' && exceptionResponse !== null && 'message' in exceptionResponse) {
      const responseMessage = (exceptionResponse as { message: unknown }).message;

      if (Array.isArray(responseMessage)) return responseMessage.join(', ');
      if (typeof responseMessage === 'string') return responseMessage;
    }

    if (exception instanceof Error) return exception.message;
    if (typeof exception === 'string') return exception;

    return 'Unknown error';
  }

  private normalizeResponse(exceptionResponse: unknown) {
    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      return exceptionResponse as Record<string, unknown>;
    }

    if (typeof exceptionResponse === 'string') {
      return { message: exceptionResponse };
    }

    return undefined;
  }
}
