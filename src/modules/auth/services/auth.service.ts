import { AppException } from '../../../common/errors/app.exception';
import { AuthErrors } from '../errors/auth.errors';
import { Injectable } from '@nestjs/common';
import { UsersService } from '../../users/services/users.service';
import { User } from '../../../../generated/prisma';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from '../dtos/login.dto';
import { RefreshTokenDto } from '../dtos/refresh-token.dto';
import * as bcrypt from 'bcrypt';
import { AuthResponse } from '../dtos/auth.response';
import { toAuthResponse } from '../mappers/auth.mapper';
import { RefreshTokensService } from './refresh-tokens.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly refreshTokensService: RefreshTokensService,
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) throw new AppException(AuthErrors.INVALID_CREDENTIALS);
    if (!user.isActive) throw new AppException(AuthErrors.USER_INACTIVE);
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid)
      throw new AppException(AuthErrors.INVALID_CREDENTIALS);
    const refreshToken = await this.refreshTokensService.issue(user.id);
    return toAuthResponse(this.generateToken(user), refreshToken);
  }

  async refresh(refreshTokenDto: RefreshTokenDto): Promise<AuthResponse> {
    const { refreshToken, user } = await this.refreshTokensService.rotate(
      refreshTokenDto.refreshToken,
    );
    return toAuthResponse(this.generateToken(user), refreshToken);
  }

  async logout(refreshTokenDto: RefreshTokenDto): Promise<void> {
    await this.refreshTokensService.revoke(refreshTokenDto.refreshToken);
  }

  generateToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }
}
