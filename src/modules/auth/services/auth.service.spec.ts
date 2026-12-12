import { AppException } from '../../../common/errors/app.exception';
import { AuthErrors } from '../errors/auth.errors';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../../users/services/users.service';
import { EUserRole } from '../../../../generated/prisma';
import { usersServiceMock } from '../../../../test/mocks/users/users.service.mock';
import { jwtServiceMock } from '../../../../test/mocks/auth/jwt.service.mock';
import { userVeterinarioMock } from '../../../../test/mocks/users/users.mock';
import { LoginDto } from '../dtos/login.dto';
import { RefreshTokensService } from './refresh-tokens.service';
import { refreshTokensServiceMock } from '../../../../test/mocks/auth/refresh-tokens.service.mock';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersServiceMock },
        { provide: JwtService, useValue: jwtServiceMock },
        { provide: RefreshTokensService, useValue: refreshTokensServiceMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: userVeterinarioMock.email,
      password: 'plain-password',
    };
    const token = 'signed-token';
    let compareSpy: jest.SpyInstance;

    function mockUserFound(
      overrides: Partial<typeof userVeterinarioMock> = {},
    ) {
      usersServiceMock.findByEmail.mockResolvedValue({
        ...userVeterinarioMock,
        ...overrides,
      });
    }

    function mockPasswordMatches(matches: boolean) {
      compareSpy.mockResolvedValue(matches as never);
    }

    beforeEach(() => {
      compareSpy = jest.spyOn(bcrypt, 'compare');
    });

    afterEach(() => {
      compareSpy.mockRestore();
    });

    it('should reject when the user does not exist', async () => {
      usersServiceMock.findByEmail.mockResolvedValue(null);

      const result = service.login(loginDto);

      await expect(result).rejects.toMatchObject(
        AuthErrors.INVALID_CREDENTIALS,
      );
      expect(usersServiceMock.findByEmail).toHaveBeenCalledWith(loginDto.email);
      expect(compareSpy).not.toHaveBeenCalled();
      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });

    it('should reject when the user is inactive', async () => {
      mockUserFound({ isActive: false });

      const result = service.login(loginDto);

      await expect(result).rejects.toMatchObject(AuthErrors.USER_INACTIVE);
      expect(compareSpy).not.toHaveBeenCalled();
      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });

    it('should reject when the password is invalid', async () => {
      mockUserFound();
      mockPasswordMatches(false);

      const result = service.login(loginDto);

      await expect(result).rejects.toMatchObject(
        AuthErrors.INVALID_CREDENTIALS,
      );
      expect(compareSpy).toHaveBeenCalledWith(
        loginDto.password,
        userVeterinarioMock.password,
      );
      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });

    it('should return an accessToken and a refreshToken when the credentials are valid', async () => {
      mockUserFound();
      mockPasswordMatches(true);
      refreshTokensServiceMock.issue.mockResolvedValue('refresh-token');
      const generateTokenSpy = jest
        .spyOn(service, 'generateToken')
        .mockReturnValue(token);

      const result = await service.login(loginDto);

      expect(result).toEqual({
        accessToken: token,
        refreshToken: 'refresh-token',
      });
      expect(generateTokenSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: userVeterinarioMock.id }),
      );
      expect(refreshTokensServiceMock.issue).toHaveBeenCalledWith(
        userVeterinarioMock.id,
      );
    });

    it('should not issue a refresh token when the login is rejected', async () => {
      mockUserFound({ isActive: false });

      await expect(service.login(loginDto)).rejects.toMatchObject(
        AuthErrors.USER_INACTIVE,
      );

      expect(refreshTokensServiceMock.issue).not.toHaveBeenCalled();
    });
  });

  describe('refresh', () => {
    it('should return a new token pair signed for the current user', async () => {
      const currentUser = {
        ...userVeterinarioMock,
        role: EUserRole.SUPERADMIN,
      };
      refreshTokensServiceMock.rotate.mockResolvedValue({
        refreshToken: 'new-refresh-token',
        user: currentUser,
      });
      jwtServiceMock.sign.mockReturnValue('new-access-token');

      const result = await service.refresh({
        refreshToken: 'old-refresh-token',
      });

      expect(refreshTokensServiceMock.rotate).toHaveBeenCalledWith(
        'old-refresh-token',
      );
      expect(jwtServiceMock.sign).toHaveBeenCalledWith({
        sub: currentUser.id,
        email: currentUser.email,
        role: EUserRole.SUPERADMIN,
      });
      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });
    });

    it('should propagate the rejection and not sign any token', async () => {
      const error = new AppException(AuthErrors.INVALID_REFRESH_TOKEN);
      refreshTokensServiceMock.rotate.mockRejectedValue(error);

      await expect(service.refresh({ refreshToken: 'bad-token' })).rejects.toBe(
        error,
      );

      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should revoke the refresh token it receives', async () => {
      refreshTokensServiceMock.revoke.mockResolvedValue(undefined);

      await expect(
        service.logout({ refreshToken: 'refresh-token' }),
      ).resolves.toBeUndefined();

      expect(refreshTokensServiceMock.revoke).toHaveBeenCalledWith(
        'refresh-token',
      );
    });
  });

  describe('generateToken', () => {
    it('should sign a payload with sub, email and role, without the password', () => {
      jwtServiceMock.sign.mockReturnValue('signed-token');

      service.generateToken(userVeterinarioMock);

      expect(jwtServiceMock.sign).toHaveBeenCalledWith({
        sub: userVeterinarioMock.id,
        email: userVeterinarioMock.email,
        role: userVeterinarioMock.role,
      });
    });

    it('should return the value produced by the signer', () => {
      jwtServiceMock.sign.mockReturnValue('signed-token');

      expect(service.generateToken(userVeterinarioMock)).toBe('signed-token');
    });
  });
});
