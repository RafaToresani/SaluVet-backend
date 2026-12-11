import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from '../services/auth.service';
import { authServiceMock } from '../../../../test/mocks/auth/auth.service.mock';
import { LoginDto } from '../dtos/login.dto';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authServiceMock }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'juan@example.com',
      password: 'plain-password',
    };

    it('should delegate to AuthService and return its result', async () => {
      const response = { accessToken: 'signed-token' };
      authServiceMock.login.mockResolvedValue(response);

      const result = await controller.login(loginDto);

      expect(authServiceMock.login).toHaveBeenCalledWith(loginDto);
      expect(result).toBe(response);
    });

    it('should propagate the error thrown by AuthService', async () => {
      const error = new UnauthorizedException('Credenciales incorrectas');
      authServiceMock.login.mockRejectedValue(error);

      await expect(controller.login(loginDto)).rejects.toBe(error);
    });
  });

  describe('refresh', () => {
    const refreshTokenDto = { refreshToken: 'refresh-token' };

    it('should delegate to AuthService and return its result', async () => {
      const response = { accessToken: 'a', refreshToken: 'b' };
      authServiceMock.refresh.mockResolvedValue(response);

      const result = await controller.refresh(refreshTokenDto);

      expect(authServiceMock.refresh).toHaveBeenCalledWith(refreshTokenDto);
      expect(result).toBe(response);
    });

    it('should propagate the error thrown by AuthService', async () => {
      const error = new UnauthorizedException('Refresh token inválido');
      authServiceMock.refresh.mockRejectedValue(error);

      await expect(controller.refresh(refreshTokenDto)).rejects.toBe(error);
    });
  });

  describe('logout', () => {
    it('should delegate to AuthService', async () => {
      authServiceMock.logout.mockResolvedValue(undefined);

      await controller.logout({ refreshToken: 'refresh-token' });

      expect(authServiceMock.logout).toHaveBeenCalledWith({
        refreshToken: 'refresh-token',
      });
    });
  });
});
