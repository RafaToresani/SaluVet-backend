import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../../users/services/users.service';
import { usersServiceMock } from '../../../../test/mocks/users/users.service.mock';
import { jwtServiceMock } from '../../../../test/mocks/auth/jwt.service.mock';
import { userVeterinarioMock } from '../../../../test/mocks/users/users.mock';
import { LoginDto } from '../dtos/login.dto';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersServiceMock },
        { provide: JwtService, useValue: jwtServiceMock },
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

      await expect(result).rejects.toThrow(
        new UnauthorizedException('Credenciales incorrectas'),
      );
      expect(usersServiceMock.findByEmail).toHaveBeenCalledWith(loginDto.email);
      expect(compareSpy).not.toHaveBeenCalled();
      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });

    it('should reject when the user is inactive', async () => {
      mockUserFound({ isActive: false });

      const result = service.login(loginDto);

      await expect(result).rejects.toThrow(
        new UnauthorizedException('Usuario no activo'),
      );
      expect(compareSpy).not.toHaveBeenCalled();
      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });

    it('should reject when the password is invalid', async () => {
      mockUserFound();
      mockPasswordMatches(false);

      const result = service.login(loginDto);

      await expect(result).rejects.toThrow(
        new UnauthorizedException('Credenciales incorrectas'),
      );
      expect(compareSpy).toHaveBeenCalledWith(
        loginDto.password,
        userVeterinarioMock.password,
      );
      expect(jwtServiceMock.sign).not.toHaveBeenCalled();
    });

    it('should return an accessToken when the credentials are valid', async () => {
      mockUserFound();
      mockPasswordMatches(true);
      const generateTokenSpy = jest
        .spyOn(service, 'generateToken')
        .mockReturnValue(token);

      const result = await service.login(loginDto);

      expect(result).toEqual({ accessToken: token });
      expect(generateTokenSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: userVeterinarioMock.id }),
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
