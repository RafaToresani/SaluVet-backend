import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';
import { EUserRole } from '../../../../generated/prisma';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  const configMock = { getOrThrow: jest.fn() };

  beforeEach(() => {
    jest.restoreAllMocks();
    configMock.getOrThrow.mockReturnValue('test-secret');
    strategy = new JwtStrategy(configMock as unknown as ConfigService);
  });

  describe('validate', () => {
    const payload = {
      sub: 'user-1',
      email: 'juan@example.com',
      role: EUserRole.VETERINARIO,
    };

    it('should return the identity carried by the token', () => {
      expect(strategy.validate(payload)).toEqual({
        userId: 'user-1',
        email: 'juan@example.com',
        role: EUserRole.VETERINARIO,
      });
    });

    it('should not write the payload to the console', () => {
      const log = jest.spyOn(console, 'log').mockImplementation();
      const info = jest.spyOn(console, 'info').mockImplementation();
      const debug = jest.spyOn(console, 'debug').mockImplementation();

      strategy.validate(payload);

      expect(log).not.toHaveBeenCalled();
      expect(info).not.toHaveBeenCalled();
      expect(debug).not.toHaveBeenCalled();
    });
  });
});
