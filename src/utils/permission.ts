export type PermissionCheck =
  | string
  | string[]
  | {
      any?: string[];
      all?: string[];
    };

const matchesPermission = (
  userPermissions: string[],
  required: string,
): boolean => {
  if (userPermissions.includes(required)) {
    return true;
  }

  const dotIndex = required.indexOf('.');
  if (dotIndex <= 0) {
    return false;
  }

  const moduleName = required.slice(0, dotIndex);
  return userPermissions.includes(`${moduleName}.manage`);
};

/**
 * Kiểm tra xem người dùng hiện tại có phải Admin hệ thống không (`roles.is_admin` / fallback `role_code === 'ADMIN'`).
 */
export const isAdminUser = (
  user?: { is_admin?: boolean | null; role_code?: string | null } | null,
): boolean => {
  if (!user) return false;
  if (typeof user.is_admin === 'boolean') {
    return user.is_admin;
  }
  return user.role_code === 'ADMIN';
};

/**
 * Kiểm tra xem danh sách quyền hạn của người dùng (userPermissions) có thỏa mãn điều kiện kiểm tra (check) hay không.
 *
 * Hỗ trợ các trường hợp:
 * 1. Không truyền điều kiện -> luôn trả về true
 * 2. Quyền wildcard đặc biệt: '*', '*:*', hoặc 'access.manage' -> luôn trả về true (Super Admin)
 * 3. Chuỗi đơn: 'orders.read' (bao gồm kế thừa từ 'orders.manage')
 * 4. Mảng chuỗi: ['orders.read', 'orders.manage'] (Người dùng có ít nhất 1 quyền - OR)
 * 5. Đối tượng nâng cao: { any?: string[]; all?: string[] }
 */
export const hasPermission = (
  userPermissions: string[] = [],
  check?: PermissionCheck,
): boolean => {
  if (!check) return true;

  // Quyền tối cao / Wildcard
  if (
    userPermissions.includes('*') ||
    userPermissions.includes('*:*') ||
    userPermissions.includes('admin') ||
    userPermissions.includes('access.manage')
  ) {
    return true;
  }

  // 1. Chuỗi đơn: 'orders.read'
  if (typeof check === 'string') {
    return matchesPermission(userPermissions, check);
  }

  // 2. Mảng chuỗi: kiểm tra có ít nhất 1 quyền (OR)
  if (Array.isArray(check)) {
    if (check.length === 0) return true;
    return check.some((p: string) => matchesPermission(userPermissions, p));
  }

  // 3. Đối tượng { any, all }
  if (check.all && check.all.length > 0) {
    const hasAll = check.all.every((p: string) =>
      matchesPermission(userPermissions, p),
    );
    if (!hasAll) return false;
  }

  if (check.any && check.any.length > 0) {
    return check.any.some((p: string) => matchesPermission(userPermissions, p));
  }

  return true;
};
