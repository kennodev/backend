import { ForbiddenException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';

class FakeController {
  @Roles('admin')
  adminOnly() {}

  open() {}
}

function buildContext(handler: () => void, role: string): ExecutionContext {
  return {
    getHandler: () => handler,
    switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
  } as unknown as ExecutionContext;
}

describe('US-06 — Restrict routes by role', () => {
  it('Given a route without role restriction, When a collaborator accesses it, Then access is granted', () => {
    const guard = new RolesGuard(new Reflector());
    const context = buildContext(FakeController.prototype.open, 'collaborator');

    const allowed = guard.canActivate(context);

    expect(allowed).toBe(true);
  });

  it('Given an admin-only route, When an admin accesses it, Then access is granted', () => {
    const guard = new RolesGuard(new Reflector());
    const context = buildContext(FakeController.prototype.adminOnly, 'admin');

    const allowed = guard.canActivate(context);

    expect(allowed).toBe(true);
  });

  it('Given an admin-only route, When a collaborator accesses it, Then access is refused', () => {
    const guard = new RolesGuard(new Reflector());
    const context = buildContext(FakeController.prototype.adminOnly, 'collaborator');

    const access = () => guard.canActivate(context);

    expect(access).toThrow(ForbiddenException);
  });
});