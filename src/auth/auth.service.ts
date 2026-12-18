import {
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from 'argon2';
import { createHash, randomBytes } from 'node:crypto';
import { SessionsRepository } from '../sessions/sessions.repository.js';
import { UsersRepository } from '../users/users.repository.js';
import type { UserRow } from '../users/users.repository.js';
import type { RegisterDto } from './dto/register.dto.js';
import { nextFailedLoginState } from './login-lock.js';

export interface PublicUser {
  id: string;
  lastName: string;
  firstNames: string;
  phone: string;
  email: string;
  profession: string;
  role: UserRow['role'];
}

export function toPublicUser(u: UserRow): PublicUser {
  return {
    id: u.id,
    lastName: u.last_name,
    firstNames: u.first_names,
    phone: u.phone,
    email: u.email,
    profession: u.profession,
    role: u.role,
  };
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
const ttlDays = () => Number(process.env.SESSION_TTL_DAYS ?? 7);
const invalidCredentials = () => new UnauthorizedException({ code: 'INVALID_CREDENTIALS' });

@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;

  constructor(
    private readonly users: UsersRepository,
    private readonly sessions: SessionsRepository,
  ) {}

  async register(dto: RegisterDto) {
    const passwordHash = await hash(dto.password);
    let user: UserRow;
    try {
      user = await this.users.create({
        lastName: dto.lastName,
        firstNames: dto.firstNames,
        phone: dto.phone,
        email: dto.email,
        profession: dto.profession,
        role: dto.role,
        passwordHash,
      });
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException({ code: 'EMAIL_ALREADY_USED' });
      }
      throw error;
    }
    const token = await this.openSession(user.id);
    return { user: toPublicUser(user), token };
  }

  async login(identifier: string, password: string) {
    const user = await this.users.findByEmail(identifier);
    if (!user) {
      this.dummyHash ??= hash('timing-equalizer');
      await verify(await this.dummyHash, password);
      throw invalidCredentials();
    }

    const now = new Date();
    if (user.locked_until && user.locked_until > now) {
      throw new HttpException({ code: 'ACCOUNT_LOCKED', lockedUntil: user.locked_until }, 429);
    }

    if (!(await verify(user.password_hash, password))) {
      const state = nextFailedLoginState(
        { count: user.failed_login_count, lastFailedAt: user.last_failed_at },
        now,
      );
      await this.users.saveFailedLogin(user.id, state.count, now, state.lockedUntil);
      throw invalidCredentials();
    }

    if (user.status === 'suspended') {
      throw new ForbiddenException({ code: 'ACCOUNT_SUSPENDED' });
    }

    await this.users.resetFailedLogins(user.id);
    const token = await this.openSession(user.id);
    return { user: toPublicUser(user), token };
  }

  logout(token: string) {
    return this.sessions.revoke(hashToken(token));
  }

  getUserFromToken(token: string): Promise<UserRow | null> {
    return this.sessions.touchAndFindUser(hashToken(token), ttlDays());
  }

  private async openSession(userId: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    await this.sessions.create(userId, hashToken(token), ttlDays());
    return token;
  }
}