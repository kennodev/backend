import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { SESSION_COOKIE } from './cookie.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const token: string | undefined = req.cookies?.[SESSION_COOKIE];
    const user = token ? await this.auth.getUserFromToken(token) : null;
    if (!token || !user) {
      throw new UnauthorizedException({ code: 'UNAUTHENTICATED' });
    }
    req.user = user;
    req.sessionToken = token;
    return true;
  }
}