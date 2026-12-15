import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { configureApp } from './config/configure-app';
import { customSwaggerOptions } from './common/utils/swagger/swagger-custom';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const configService = app.get(ConfigService);
  const port = configService.getOrThrow<number>('port');
  configureApp(app);

  const config = new DocumentBuilder()
    .setTitle('Saluvet API')
    .setDescription('API para la gestión de la clínica veterinaria Saluvet')
    .setVersion(`${configService.get('app.version')}`)
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, documentFactory, customSwaggerOptions);

  await app.listen(port);
}
void bootstrap();
