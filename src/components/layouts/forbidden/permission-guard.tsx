import type { ReactNode } from 'react';
import { useLocation } from 'react-router';

import { paths } from '@/config/paths';

import { ForbiddenPage } from './forbidden-page';

export type RoutePermissionGuardProps = {
  children: ReactNode;
  isAuthorized?: boolean;
  checkAccess?: (pathname: string) => boolean;
  fallbackHref?: string;
};

/**
 * Chặn render nội dung trang nếu tài khoản không có quyền tương ứng với route hiện tại,
 * đồng thời hiển thị màn hình 403 để người dùng quay lại trang trước đó.
 */
export const RoutePermissionGuard = ({
  children,
  isAuthorized,
  checkAccess,
  fallbackHref = paths.app.dashboard.getHref(),
}: RoutePermissionGuardProps) => {
  const { pathname } = useLocation();
  const allowed = checkAccess ? checkAccess(pathname) : (isAuthorized ?? true);

  if (!allowed) {
    return (
      <ForbiddenPage
        variant="dashboard"
        blockedPath={pathname}
        fallbackHref={fallbackHref}
      />
    );
  }

  return <>{children}</>;
};
