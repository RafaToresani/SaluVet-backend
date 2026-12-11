import { AuthResponse } from '../dtos/auth.response';

export function toAuthResponse(
  accessToken: string,
  refreshToken: string,
): AuthResponse {
  return { accessToken, refreshToken };
}
