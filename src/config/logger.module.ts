import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { DestinationStream, destination } from 'pino';
import { HttpLogger, pinoHttp } from 'pino-http';
import { LOG_DESTINATION, REQUEST_LOGGER } from './constants/logger.constants';
import { createLoggerOptions } from './logger.config';

@Module({
  providers: [
    { provide: LOG_DESTINATION, useFactory: () => destination(1) },
    {
      provide: REQUEST_LOGGER,
      inject: [ConfigService, LOG_DESTINATION],
      useFactory: (configService: ConfigService, stream: DestinationStream) =>
        pinoHttp(
          createLoggerOptions(configService.getOrThrow<string>('logLevel')),
          stream,
        ),
    },
  ],
  exports: [REQUEST_LOGGER],
})
class RequestLoggerModule {}

@Module({
  imports: [
    RequestLoggerModule,
    LoggerModule.forRootAsync({
      imports: [RequestLoggerModule],
      inject: [ConfigService, REQUEST_LOGGER],
      useFactory: (configService: ConfigService, { logger }: HttpLogger) => ({
        pinoHttp: {
          ...createLoggerOptions(configService.getOrThrow<string>('logLevel')),
          logger,
        },
        useExisting: true,
      }),
    }),
  ],
})
export class AppLoggerModule {}
