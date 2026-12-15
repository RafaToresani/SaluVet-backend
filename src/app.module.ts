import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './config/prisma/prisma.module';
import configuration from './config/configuration';
import { UsersService } from './modules/users/services/users.service';
import { EUserRole } from '../generated/prisma';
import { AuthModule } from './modules/auth/auth.module';
import { RegisterDto } from './modules/auth/dtos/register.dto';
import { OwnersModule } from './modules/owners/owners.module';
import { PetsModule } from './modules/pets/pets.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { ClinicalServicesModule } from './modules/clinical-services/clinical-services.module';
import { ClinicalServicesService } from './modules/clinical-services/services/clinical-services.service';
import { CreateClinicalServiceDto } from './modules/clinical-services/dtos/create-clinical-service.dto';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { MedicalRecordsModule } from './modules/medical-records/medical-records.module';
import * as fs from 'fs';
import * as path from 'path';
import { AppLoggerModule } from './config/logger.module';
import { validateEnv } from './config/env.validation';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { createThrottlerOptions } from './config/rate-limit.config';
import { AppThrottlerGuard } from './common/guards/app-throttler.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [configuration],
      expandVariables: true,
      validate: validateEnv,
    }),
    AppLoggerModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService, Reflector],
      useFactory: createThrottlerOptions,
    }),
    PrismaModule,
    UsersModule,
    AuthModule,
    OwnersModule,
    PetsModule,
    ScheduleModule,
    ClinicalServicesModule,
    AppointmentsModule,
    MedicalRecordsModule,
  ],
  controllers: [],
  providers: [{ provide: APP_GUARD, useClass: AppThrottlerGuard }],
})
export class AppModule {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
    private readonly clinicalService: ClinicalServicesService,
  ) {}

  async onApplicationBootstrap() {
    await this.ensureSuperAdmin();
    await this.seedClinicalServices();
  }

  private async ensureSuperAdmin() {
    const superAdmin = await this.usersService.superAdminExists();
    if (superAdmin) return;

    const superAdminRequest: RegisterDto = {
      name: this.configService.getOrThrow<string>('superAdmin.name'),
      email: this.configService.getOrThrow<string>('superAdmin.email'),
      password: this.configService.getOrThrow<string>('superAdmin.password'),
      role: EUserRole.SUPERADMIN,
    };

    await this.usersService.createUser(superAdminRequest);
  }

  private async seedClinicalServices() {
    const existing = await this.clinicalService.count();
    if (existing > 0) return;

    const filePath = path.join(
      __dirname,
      'modules',
      'clinical-services',
      'seeds',
      'clinical-services.json',
    );
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const services = JSON.parse(fileContent) as CreateClinicalServiceDto[];

    await this.clinicalService.bulkCreate(services);
  }
}
