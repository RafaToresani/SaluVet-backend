import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { INTERNAL_ERROR_CODE } from '../constants/error.constants';
import { ErrorBody } from '../interfaces/error.interfaces';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: ErrorBody = {};

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();

      const responseBody = exception.getResponse();

      body =
        typeof responseBody === 'string'
          ? { message: responseBody }
          : (responseBody as ErrorBody);
    }

    console.error(`[Error] ${request.method} ${request.url}`, exception);

    response.status(statusCode).json({
      success: false,
      data: null,
      code: body.code ?? this.defaultCode(statusCode),
      message: body.message || 'Internal server error',
      params: body.params,
      errors: body.errors,
      statusCode,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  private defaultCode(status: HttpStatus): string {
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) return INTERNAL_ERROR_CODE;
    return HttpStatus[status] ?? INTERNAL_ERROR_CODE;
  }
}
