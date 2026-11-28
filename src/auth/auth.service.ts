import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { createHash } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import { AuthUser, JwtPayload } from './auth-user.interface.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<AuthUser | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user || !(await compare(password, user.password))) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }

  async login(user: AuthUser) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>(
        'JWT_REFRESH_SECRET',
        'default_refresh_secret',
      ),
      expiresIn: 604800,
    });

    await this.usersService.saveRefreshToken(
      user.id,
      this.hashToken(refreshToken),
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  }

  async refreshTokens(refreshToken: string) {
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
          'default_refresh_secret',
        ),
      });
    } catch {
      throw new UnauthorizedException('Недействительный refresh token');
    }

    const user = await this.usersService.findByIdWithRefreshToken(payload.sub);
    if (
      !user ||
      !user.refreshTokenHash ||
      user.refreshTokenHash !== this.hashToken(refreshToken)
    ) {
      throw new UnauthorizedException('Недействительный refresh token');
    }

    return this.login({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }

  async logout(userId: number) {
    await this.usersService.saveRefreshToken(userId, null);
    return { message: 'Выход выполнен' };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
