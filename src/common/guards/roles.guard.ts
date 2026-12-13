import { AppException } from '../errors/app.exception';
import { CommonErrors } from '../errors/common.errors';
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { EUserRole } from '../../../generated/prisma';
import { ROLES_KEY } from '../decorators/role.decorator';
import { AuthenticatedRequest } from '../types/authenticated-request';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<EUserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!user?.role) {
      throw new AppException(CommonErrors.ROLE_MISSING);
    }

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      throw new AppException(CommonErrors.ROLE_NOT_ALLOWED, {
        role: user.role,
      });
    }

    return true;
  }
}
