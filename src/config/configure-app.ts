import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { HttpLogger } from 'pino-http';
import { REQUEST_LOGGER } from './constants/logger.constants';
import { ResponseInterceptor } from '../common/interceptors/response.interceptor';
import { HttpExceptionFilter } from '../common/filters/http-exception.filter';
import { validationExceptionFactory } from '../common/errors/validation-exception.factory';

export function configureApp(app: INestApplication): void {
  app.useLogger(app.get(Logger));
  app.use(app.get<HttpLogger>(REQUEST_LOGGER));
  const configService = app.get(ConfigService);
  const version = configService.get<string>('version');
  app.setGlobalPrefix(`api/${version}`);
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      exceptionFactory: validationExceptionFactory,
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
}
