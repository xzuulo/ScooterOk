import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../users/role.enum.js';
import { AuthUser } from './auth-user.interface.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './roles.decorator.js';

@ApiTags('Авторизация')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @UseGuards(AuthGuard('local'))
  @ApiBody({ type: LoginDto })
  @ApiOperation({ summary: 'Войти и получить JWT' })
  login(@Request() request: { user: AuthUser }) {
    return this.authService.login(request.user);
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Получить данные текущего пользователя' })
  getProfile(@Request() request: { user: AuthUser }) {
    return request.user;
  }

  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Обновить пару JWT' })
  refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto.refresh_token);
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Выйти из системы' })
  logout(@Request() request: { user: AuthUser }) {
    return this.authService.logout(request.user.id);
  }

  @Get('admin')
  @Roles(Role.ADMIN)
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Проверить доступ администратора' })
  adminDashboard() {
    return { message: 'Admin dashboard' };
  }
}
