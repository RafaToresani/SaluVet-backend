import { toAuthResponse } from './auth.mapper';

describe('toAuthResponse', () => {
  it('should wrap the access token in an AuthResponse', () => {
    expect(toAuthResponse('signed-token')).toEqual({
      accessToken: 'signed-token',
    });
  });
});
