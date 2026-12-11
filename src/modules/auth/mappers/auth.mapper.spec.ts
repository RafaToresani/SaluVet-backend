import { toAuthResponse } from './auth.mapper';

describe('toAuthResponse', () => {
  it('should wrap the access and refresh tokens in an AuthResponse', () => {
    expect(toAuthResponse('signed-token', 'opaque-refresh-token')).toEqual({
      accessToken: 'signed-token',
      refreshToken: 'opaque-refresh-token',
    });
  });
});
