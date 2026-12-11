import { AuthResponse } from '../dtos/auth.response';

export function toAuthResponse(accessToken: string): AuthResponse {
  return { accessToken };
}
