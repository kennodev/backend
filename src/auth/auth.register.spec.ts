import type { INestApplication } from '@nestjs/common';
import {
  buildRegisterPayload,
  createTestApp,
  register,
  resetDatabase,
} from '../../test/helpers.js';

let app: INestApplication;

beforeAll(async () => {
  app = await createTestApp();
});

beforeEach(() => resetDatabase(app));

afterAll(() => app.close());

describe('US-03 — Register as a delegator', () => {
  it('Given a valid payload, When the visitor registers, Then the response status is 201', async () => {
    const payload = buildRegisterPayload();

    const response = await register(app, payload);

    expect(response.status).toBe(201);
  });

  it('Given an email already used, When another visitor registers with it, Then the request is rejected with status 409', async () => {
    await register(app, buildRegisterPayload());

    const response = await register(app, buildRegisterPayload());

    expect(response.status).toBe(409);
  });

  it('Given an email with capital letters, When the visitor registers, Then the email is stored in lowercase', async () => {
    const payload = buildRegisterPayload({ email: '  Kenneth@Example.COM ' });

    const response = await register(app, payload);

    expect(response.body.user.email).toBe('kenneth@example.com');
  });

  it('Given a valid payload, When the visitor registers, Then the response never contains the password', async () => {
    const payload = buildRegisterPayload();

    const response = await register(app, payload);

    expect(JSON.stringify(response.body)).not.toContain('password');
  });

  it('Given a valid payload, When the visitor registers, Then the session cookie is HttpOnly', async () => {
    const payload = buildRegisterPayload();

    const response = await register(app, payload);

    expect(String(response.headers['set-cookie'])).toContain('HttpOnly');
  });

  it('Given a password without a digit, When the visitor registers, Then the request is rejected with status 400', async () => {
    const payload = buildRegisterPayload({ password: 'OnlyLetters' });

    const response = await register(app, payload);

    expect(response.status).toBe(400);
  });

  it('Given an invalid phone number, When the visitor registers, Then the request is rejected with status 400', async () => {
    const payload = buildRegisterPayload({ phone: '97000000' });

    const response = await register(app, payload);

    expect(response.status).toBe(400);
  });

  it('Given the terms not accepted, When the visitor registers, Then the request is rejected with status 400', async () => {
    const payload = buildRegisterPayload({ acceptTerms: false });

    const response = await register(app, payload);

    expect(response.status).toBe(400);
  });

  it('Given an admin role in the payload, When the visitor registers, Then the request is rejected with status 400', async () => {
    const payload = buildRegisterPayload({ role: 'admin' });

    const response = await register(app, payload);

    expect(response.status).toBe(400);
  });
});

describe('US-04 — Register as a collaborator', () => {
  it('Given the collaborator role, When the visitor registers, Then the created user has the collaborator role', async () => {
    const payload = buildRegisterPayload({ role: 'collaborator' });

    const response = await register(app, payload);

    expect(response.body.user.role).toBe('collaborator');
  });
});