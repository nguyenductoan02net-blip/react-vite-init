import { describe, expect, it } from 'vitest';

import { hasPermission, isAdminUser } from '../permission';

describe('hasPermission utility', () => {
  it('returns true when no check condition is specified', () => {
    expect(hasPermission(['orders.read'])).toBe(true);
    expect(hasPermission([], undefined)).toBe(true);
  });

  it('returns true when user has wildcard permission (*, *:*, access.manage)', () => {
    expect(hasPermission(['*'], 'orders.delete')).toBe(true);
    expect(hasPermission(['*:*'], ['agency.delete'])).toBe(true);
    expect(
      hasPermission(['access.manage'], {
        all: ['orders.read', 'orders.delete'],
      }),
    ).toBe(true);
  });

  it('checks single string permission correctly', () => {
    const userPerms = ['orders.read', 'orders.create'];
    expect(hasPermission(userPerms, 'orders.read')).toBe(true);
    expect(hasPermission(userPerms, 'orders.delete')).toBe(false);
  });

  it('checks array of permissions as OR condition', () => {
    const userPerms = ['orders.read'];
    expect(hasPermission(userPerms, ['orders.read', 'orders.create'])).toBe(
      true,
    );
    expect(hasPermission(userPerms, ['orders.create', 'orders.delete'])).toBe(
      false,
    );
    expect(hasPermission(userPerms, [])).toBe(true);
  });

  it('checks object condition with "any" and "all"', () => {
    const userPerms = ['orders.read', 'orders.create', 'agency.read'];

    // All match
    expect(
      hasPermission(userPerms, { all: ['orders.read', 'orders.create'] }),
    ).toBe(true);
    // Not all match
    expect(
      hasPermission(userPerms, { all: ['orders.read', 'orders.delete'] }),
    ).toBe(false);

    // Any match
    expect(
      hasPermission(userPerms, { any: ['agency.read', 'agency.delete'] }),
    ).toBe(true);
    expect(
      hasPermission(userPerms, { any: ['agency.delete', 'orders.delete'] }),
    ).toBe(false);

    // Combination of both
    expect(
      hasPermission(userPerms, {
        all: ['orders.read'],
        any: ['agency.read', 'orders.delete'],
      }),
    ).toBe(true);

    expect(
      hasPermission(userPerms, {
        all: ['orders.read', 'orders.delete'],
        any: ['agency.read'],
      }),
    ).toBe(false);
  });

  it('treats <module>.manage as granting all actions in the same module', () => {
    const userPerms = ['orders.manage'];
    expect(hasPermission(userPerms, 'orders.read')).toBe(true);
    expect(hasPermission(userPerms, 'orders.review')).toBe(true);
    expect(hasPermission(userPerms, 'orders.delete')).toBe(true);
    expect(hasPermission(userPerms, 'branch.read')).toBe(false);
  });

  it('detects admin users from is_admin flag with role_code fallback', () => {
    expect(isAdminUser({ is_admin: true, role_code: 'CS' })).toBe(true);
    expect(isAdminUser({ is_admin: false, role_code: 'ADMIN' })).toBe(false);
    expect(isAdminUser({ role_code: 'ADMIN' })).toBe(true);
    expect(isAdminUser({ role_code: 'CS' })).toBe(false);
    expect(isAdminUser(null)).toBe(false);
  });
});
