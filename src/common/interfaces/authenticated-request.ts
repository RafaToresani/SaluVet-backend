import { Request } from 'express';
import { EUserRole } from 'generated/prisma';

/** Usuario que `JwtStrategy.validate` deja en `request.user`. */
export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: EUserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
