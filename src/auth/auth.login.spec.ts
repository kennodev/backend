import type { INestApplication } from '@nestjs/common';
import {
  buildRegisterPayload,
  createTestApp,
  failLogins,
  login,
  logout,
  me,
  register,
  registerAndGetCookie,
  resetDatabase,
} from '../../test/helpers.js';

let app: INestApplication;

beforeAll(async () => {
  app = await createTestApp();
});

beforeEach(() => resetDatabase(app));

afterAll(() => app.close());

describe('US-05 — Log in', () => {
  it('Given a registered user, When they log in with the right password, Then the response status is 200', async () => {
    await register(app, buildRegisterPayload());

    const response = await login(app, 'kenneth@example.com', 'Secret123');

    expect(response.status).toBe(200);
  });

  it('Given a registered user, When they log in with a wrong password, Then the request is rejected with status 401', async () => {
    await register(app, buildRegisterPayload());

    const response = await login(app, 'kenneth@example.com', 'WrongPass1');

    expect(response.status).toBe(401);
  });

  it('Given an unknown email, When someone logs in, Then the error code is INVALID_CREDENTIALS', async () => {
    const unknownEmail = 'nobody@example.com';

    const response = await login(app, unknownEmail, 'Secret123');

    expect(response.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('Given a registered user, When they log in with a capitalized email, Then the response status is 200', async () => {
    await register(app, buildRegisterPayload());

    const response = await login(app, 'KENNETH@Example.com', 'Secret123');

    expect(response.status).toBe(200);
  });

  it('Given 5 failed attempts, When the user tries again with the right password, Then the account is locked with status 429', async () => {
    await register(app, buildRegisterPayload());
    await failLogins(app, 'kenneth@example.com', 5);

    const response = await login(app, 'kenneth@example.com', 'Secret123');

    expect(response.status).toBe(429);
  });
});

describe('US-06 — Access the private space', () => {
  it('Given no session cookie, When the visitor calls /auth/me, Then the request is rejected with status 401', async () => {
    const noCookie = undefined;

    const response = await me(app, noCookie);

    expect(response.status).toBe(401);
  });

  it('Given a logged-in user, When they call /auth/me, Then the response status is 200', async () => {
    const cookie = await registerAndGetCookie(app);

    const response = await me(app, cookie);

    expect(response.status).toBe(200);
  });

  it('Given a user who logged out, When they call /auth/me with the old cookie, Then the request is rejected with status 401', async () => {
    const cookie = await registerAndGetCookie(app);
    await logout(app, cookie);

    const response = await me(app, cookie);

    expect(response.status).toBe(401);
  });
});