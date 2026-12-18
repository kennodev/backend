import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { DatabaseService } from '../src/database/database.service.js';

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export async function resetDatabase(app: INestApplication) {
  await app.get(DatabaseService).query('TRUNCATE identity.sessions, identity.users CASCADE');
}

export function buildRegisterPayload(overrides: Record<string, unknown> = {}) {
  return {
    lastName: 'Dossou',
    firstNames: 'Kenneth',
    phone: '+22997000000',
    email: 'kenneth@example.com',
    profession: 'Web developer',
    password: 'Secret123',
    role: 'delegator',
    acceptTerms: true,
    ...overrides,
  };
}

export const register = (app: INestApplication, payload = buildRegisterPayload()) =>
  request(app.getHttpServer()).post('/api/v1/auth/register').send(payload);

export const login = (app: INestApplication, identifier: string, password: string) =>
  request(app.getHttpServer()).post('/api/v1/auth/login').send({ identifier, password });

export const me = (app: INestApplication, cookie?: string[]) =>
  request(app.getHttpServer())
    .get('/api/v1/auth/me')
    .set('Cookie', cookie ?? []);

export const logout = (app: INestApplication, cookie: string[]) =>
  request(app.getHttpServer()).post('/api/v1/auth/logout').set('Cookie', cookie);

export async function registerAndGetCookie(app: INestApplication): Promise<string[]> {
  const response = await register(app, buildRegisterPayload());
  return response.headers['set-cookie'] as unknown as string[];
}

export async function failLogins(app: INestApplication, identifier: string, times: number) {
  for (let attempt = 0; attempt < times; attempt += 1) {
    await login(app, identifier, 'WrongPass1');
  }
}