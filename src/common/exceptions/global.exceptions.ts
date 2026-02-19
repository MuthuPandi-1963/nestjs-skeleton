import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { RESPONSE_MESSAGE } from '../messages/response.message';

@Catch()
export class GlobalException implements ExceptionFilter {
  private readonly logger = new Logger(GlobalException.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isProduction = process.env.NODE_ENV === 'production';

    let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = RESPONSE_MESSAGE.ERROR;
    let errorCode: string = 'INTERNAL_SERVER_ERROR';
    let details: any = null;

    // 1️⃣ Handle NestJS Http Exceptions (400, 401, 404, etc.)
    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse() as
        | string
        | { message?: string | string[]; error?: string };

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else {
        message =
          (Array.isArray(exceptionResponse?.message)
            ? exceptionResponse.message.join(', ')
            : exceptionResponse?.message) ||
          RESPONSE_MESSAGE.BAD_REQUEST;

        errorCode = exceptionResponse?.error || 'HTTP_EXCEPTION';
        details = exceptionResponse;
      }
    }

    // 2️⃣ Prisma Known Errors
    else if (this.isPrismaError(exception)) {
      const prismaError = exception as any;

      switch (prismaError.code) {
        case 'P2002':
          statusCode = HttpStatus.CONFLICT;
          message = RESPONSE_MESSAGE.CONFLICT;
          errorCode = 'PRISMA_UNIQUE_CONSTRAINT';
          break;

        case 'P2025':
          statusCode = HttpStatus.NOT_FOUND;
          message = RESPONSE_MESSAGE.NOT_FOUND;
          errorCode = 'PRISMA_RECORD_NOT_FOUND';
          break;

        default:
          statusCode = HttpStatus.BAD_REQUEST;
          message = RESPONSE_MESSAGE.BAD_REQUEST;
          errorCode = 'PRISMA_ERROR';
      }

      details = prismaError.meta || null;
    }

    // 3️⃣ Validation Errors (class-validator / pipes)
    else if (this.isValidationError(exception)) {
      statusCode = HttpStatus.BAD_REQUEST;
      message = RESPONSE_MESSAGE.VALIDATION_FAILED;
      errorCode = 'VALIDATION_ERROR';
      details = (exception as any).response?.message || null;
    }

    // 4️⃣ Unknown / Unhandled Errors (CRITICAL)
    else {
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
      message = RESPONSE_MESSAGE.ERROR;
      errorCode = 'UNHANDLED_EXCEPTION';
      details = exception;
    }

    // 🔒 Log FULL error internally (never lose debugging data)
    this.logger.error(
      `EXCEPTION [${errorCode}] ${request.method} ${request.url}`,
      (exception as any)?.stack || JSON.stringify(exception),
    );

    // 🚀 Standardized Production Response
    response.status(statusCode).json({
      status: 'FAILED',
      success: false,
      statusCode,
      message,
      errorCode,path: request.url,
      timestamp: new Date().toISOString(),
      ...( !isProduction && details ? { DETAILS: details } : {} ),
    });
  }

  private isPrismaError(exception: unknown): boolean {
    return (
      typeof exception === 'object' &&
      exception !== null &&
      'code' in exception &&
      typeof (exception as any).code === 'string' &&
      (exception as any).code.startsWith('P')
    );
  }

  private isValidationError(exception: unknown): boolean {
    return (
      typeof exception === 'object' &&
      exception !== null &&
      (exception as any).response?.message &&
      (exception as any).status === 400
    );
  }
}
