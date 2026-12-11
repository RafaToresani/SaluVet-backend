import { Request } from 'express';
import { EUserRole } from '../../../generated/prisma';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: EUserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}
