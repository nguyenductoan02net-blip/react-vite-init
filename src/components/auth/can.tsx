import * as React from 'react';

import { hasPermission, type PermissionCheck } from '@/utils/permission';

export interface CanProps {
  /**
   * Danh sách quyền hạn hiện tại của người dùng (truyền từ auth/context của app).
   */
  permissions?: string[];
  /**
   * Quyền đơn lẻ, ví dụ: 'orders.create'
   */
  permission?: string;
  /**
   * Danh sách quyền (thỏa mãn ít nhất một quyền - OR)
   */
  any?: string[];
  /**
   * Danh sách quyền (bắt buộc phải có đủ tất cả các quyền - AND)
   */
  all?: string[];
  /**
   * Component hiển thị dự phòng khi người dùng không đủ quyền (mặc định là null)
   */
  fallback?: React.ReactNode;
  /**
   * Nội dung hiển thị khi có quyền. Hỗ trợ cả ReactNode hoặc Render Props: `(allowed: boolean) => ReactNode`
   */
  children?: React.ReactNode | ((allowed: boolean) => React.ReactNode);
}

/**
 * Component kiểm tra phân quyền khai báo (Declarative Authorization Gate).
 * Ẩn/hiện hoặc tùy biến render bất kỳ component nào theo quyền hạn người dùng.
 */
export const Can = ({
  permissions = [],
  permission,
  any,
  all,
  fallback = null,
  children,
}: CanProps): React.ReactElement | null => {
  const checkCondition: PermissionCheck | undefined = React.useMemo(() => {
    if (all && all.length > 0) {
      return { all, any };
    }
    if (any && any.length > 0) {
      return any;
    }
    if (permission) {
      return permission;
    }
    return undefined;
  }, [permission, any, all]);

  const isAllowed = hasPermission(permissions, checkCondition);

  if (typeof children === 'function') {
    return <>{children(isAllowed)}</>;
  }

  if (isAllowed) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};
