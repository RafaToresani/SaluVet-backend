import { AppException } from '../../../common/errors/app.exception';
import { UserErrors } from '../errors/users.errors';
import { Injectable } from '@nestjs/common';
import { EUserRole, User } from '../../../../generated/prisma';
import { PrismaService } from '../../../config/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from '../../auth/dtos/register.dto';
import { UserResponse } from '../dtos/user.response';
import { userToUserResponse } from '../mappers/user.mapper';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { UpdatePasswordDto } from '../dtos/update-password.dto';
import { UpdateUserBySuperAdminDto } from '../dtos/update-user-by-super-admin.dto';
import { ConfigService } from '@nestjs/config';
import { ScheduleConfigService } from '../../schedule/services/schedule-config.service';
import { ClinicalServicesService } from '../../clinical-services/services/clinical-services.service';
@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly scheduleConfigService: ScheduleConfigService,
    private readonly clinicalServicesService: ClinicalServicesService,
  ) {}

  async getUser(id: string): Promise<UserResponse> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });
    if (!user) throw new AppException(UserErrors.NOT_FOUND);
    return userToUserResponse(user);
  }

  async getUsers(
    role?: EUserRole,
    email?: string,
    name?: string,
  ): Promise<UserResponse[]> {
    const users = await this.prisma.user.findMany({
      where: {
        role: role ? role : undefined,
        email: email ? { contains: email, mode: 'insensitive' } : undefined,
        name: name ? { contains: name, mode: 'insensitive' } : undefined,
      },
    });

    return users.map((user) => userToUserResponse(user));
  }

  async getUserById(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: {
        email: this.normalizeEmail(email),
      },
    });
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async createUser(request: RegisterDto): Promise<UserResponse> {
    const superAdmin = await this.superAdminExists();
    if (request.role === EUserRole.SUPERADMIN && superAdmin)
      throw new AppException(UserErrors.SUPERADMIN_EXISTS);
    const existingUser = await this.findByEmail(request.email);
    if (existingUser) throw new AppException(UserErrors.EMAIL_TAKEN);
    const hashedPassword = await bcrypt.hash(request.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: request.name,
        email: this.normalizeEmail(request.email),
        password: hashedPassword,
        role: request.role,
      },
    });

    if (user.role === EUserRole.VETERINARIO) {
      await this.scheduleConfigService.initializeScheduleConfig(user.id);
      await this.clinicalServicesService.initializeUserClinicalServices(
        user.id,
      );
    }

    return userToUserResponse(user);
  }

  async toggleActive(id: string): Promise<UserResponse> {
    const userFound = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    const user = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: {
          id,
        },
        data: {
          isActive: !userFound.isActive,
        },
      });
      if (!updated.isActive) {
        await tx.refreshToken.updateMany({
          where: { userId: id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      return updated;
    });
    return userToUserResponse(user);
  }

  async updateUser(
    userId: string,
    request: UpdateUserDto,
  ): Promise<UserResponse> {
    const userFound = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    if (request.email) {
      const existingUser = await this.findByEmail(request.email);
      if (existingUser) throw new AppException(UserErrors.EMAIL_TAKEN);
    }
    const user = await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        name: request.name ? request.name : userFound.name,
        email: request.email
          ? this.normalizeEmail(request.email)
          : userFound.email,
      },
    });
    return userToUserResponse(user);
  }

  async updateUserBySuperadmin(
    id: string,
    request: UpdateUserBySuperAdminDto,
  ): Promise<UserResponse> {
    const userFound = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    if (request.email) {
      const existingUser = await this.findByEmail(request.email);
      if (existingUser) throw new AppException(UserErrors.EMAIL_TAKEN);
    }
    if (request.role === EUserRole.SUPERADMIN)
      throw new AppException(UserErrors.SUPERADMIN_ROLE_NOT_ALLOWED);
    const user = await this.prisma.user.update({
      where: {
        id,
      },
      data: {
        name: request.name ? request.name : userFound.name,
        email: request.email
          ? this.normalizeEmail(request.email)
          : userFound.email,
        role: request.role ? request.role : userFound.role,
      },
    });
    return userToUserResponse(user);
  }

  async superAdminExists(): Promise<boolean> {
    const superAdmin = await this.prisma.user.findFirst({
      where: {
        role: EUserRole.SUPERADMIN,
      },
    });
    if (superAdmin) return true;
    return false;
  }

  async updatePassword(
    userId: string,
    request: UpdatePasswordDto,
  ): Promise<UserResponse> {
    const userFound = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    const isPasswordValid = await bcrypt.compare(
      request.oldPassword,
      userFound.password,
    );
    if (!isPasswordValid) throw new AppException(UserErrors.PASSWORD_MISMATCH);
    const hashedPassword = await bcrypt.hash(request.newPassword, 10);
    const user = await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        password: hashedPassword,
      },
    });
    return userToUserResponse(user);
  }

  async changePasswordBySuperadmin(id: string): Promise<UserResponse> {
    const userFound = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });
    if (!userFound) throw new AppException(UserErrors.NOT_FOUND);
    const resetPassword = this.configService.get<string>('resetPassword');
    if (!resetPassword)
      throw new AppException(UserErrors.PASSWORD_RESET_UNAVAILABLE);
    const hashedPassword = await bcrypt.hash(resetPassword, 10);
    const user = await this.prisma.user.update({
      where: {
        id,
      },
      data: {
        password: hashedPassword,
      },
    });
    return userToUserResponse(user);
  }
}
