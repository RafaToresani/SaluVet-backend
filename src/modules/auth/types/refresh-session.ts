import { User } from '../../../../generated/prisma';

export interface RefreshSession {
  refreshToken: string;
  user: User;
}
