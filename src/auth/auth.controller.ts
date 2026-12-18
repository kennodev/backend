import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import type { UserRow } from '../users/users.repository.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService, toPublicUser } from './auth.service.js';
import { clearSessionCookie, setSessionCookie } from './cookie.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.auth.register(dto);
    setSessionCookie(res, token);
    return { user, token };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.auth.login(dto.identifier, dto.password);
    setSessionCookie(res, token);
    return { user, token };
  }

  @Post('logout')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  async logout(@Req() req: { sessionToken: string }, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.sessionToken);
    clearSessionCookie(res);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() req: { user: UserRow }) {
    return { user: toPublicUser(req.user) };
  }
}