import { nextFailedLoginState } from './login-lock.js';

describe('US-05 — Lock the account after repeated failures', () => {
  it('Given 4 recent failures, When a 5th failure happens, Then the account is locked', () => {
    const now = new Date('2026-12-02T10:00:00Z');
    const current = { count: 4, lastFailedAt: new Date('2026-12-02T09:55:00Z') };

    const state = nextFailedLoginState(current, now);

    expect(state.lockedUntil).not.toBeNull();
  });

  it('Given 2 failures older than 15 minutes, When a new failure happens, Then the counter restarts at 1', () => {
    const now = new Date('2026-12-02T10:00:00Z');
    const current = { count: 2, lastFailedAt: new Date('2026-12-02T09:30:00Z') };

    const state = nextFailedLoginState(current, now);

    expect(state.count).toBe(1);
  });
});