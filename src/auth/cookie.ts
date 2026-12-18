import type { Response } from 'express';

export const SESSION_COOKIE = 'taskd_session';
const ttlDays = () => Number(process.env.SESSION_TTL_DAYS ?? 7);

export function setSessionCookie(res: Response, token: string) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE !== 'false',
    sameSite: 'lax',
    path: '/',
    maxAge: ttlDays() * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}