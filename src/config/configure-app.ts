import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { HttpLogger } from 'pino-http';
import { ResponseInterceptor } from '../common/interceptors/response.interceptor';
import { HttpExceptionFilter } from '../common/filters/http-exception.filter';
import { validationExceptionFactory } from '../common/errors/validation-exception.factory';
import helmet from 'helmet';
import {
  REQUEST_ID_HEADER,
  REQUEST_LOGGER,
} from './constants/logger.constants';
import { RETRY_AFTER_HEADER } from '../common/constants/rate-limit.constants';
import {
  CSP_DATA,
  CSP_SELF,
  SWAGGER_FAVICON_ORIGIN,
} from './constants/security.constants';

export function configureApp(app: INestApplication): void {
  app.useLogger(app.get(Logger));
  app.use(app.get<HttpLogger>(REQUEST_LOGGER));
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: { 'img-src': [CSP_SELF, CSP_DATA, SWAGGER_FAVICON_ORIGIN] },
      },
    }),
  );
  const configService = app.get(ConfigService);
  const corsOrigins = configService.getOrThrow<string[]>('cors.origins');
  app.enableCors({
    origin: corsOrigins.length > 0 ? corsOrigins : false,
    exposedHeaders: [REQUEST_ID_HEADER, RETRY_AFTER_HEADER],
  });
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
