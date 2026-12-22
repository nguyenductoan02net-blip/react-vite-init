import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { rtlRender, screen, userEvent } from '@/testing/test-utils';

import { ForbiddenPage, RoutePermissionGuard } from '..';

const mockNavigate = vi.fn();

vi.mock('react-router', async () => {
  const actual =
    await vi.importActual<typeof import('react-router')>('react-router');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('RoutePermissionGuard & ForbiddenPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders protected children when user is authorized', () => {
    rtlRender(
      <MemoryRouter initialEntries={['/app/orders']}>
        <RoutePermissionGuard isAuthorized>
          <div>Protected Orders Content</div>
        </RoutePermissionGuard>
      </MemoryRouter>,
    );

    expect(screen.getByText('Protected Orders Content')).toBeInTheDocument();
    expect(
      screen.queryByText('Bạn không có quyền truy cập trang này'),
    ).not.toBeInTheDocument();
  });

  it('blocks unauthorized route via checkAccess, renders 403 page, and navigates back on click', async () => {
    const user = userEvent.setup();
    Object.defineProperty(window.history, 'length', {
      configurable: true,
      value: 3,
    });

    rtlRender(
      <MemoryRouter initialEntries={['/app/kpi/config']}>
        <Routes>
          <Route
            path="*"
            element={
              <RoutePermissionGuard
                checkAccess={(path: string) => path !== '/app/kpi/config'}
              >
                <div>Secret KPI Config</div>
              </RoutePermissionGuard>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Secret KPI Config')).not.toBeInTheDocument();
    expect(
      screen.getByText('403 • Không có quyền truy cập'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Bạn không có quyền truy cập trang này'),
    ).toBeInTheDocument();
    expect(screen.getByText('/app/kpi/config')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Quay lại trang trước/i }),
    );
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it('falls back to safe dashboard href when browser history has no previous entry', async () => {
    const user = userEvent.setup();
    Object.defineProperty(window.history, 'length', {
      configurable: true,
      value: 1,
    });

    rtlRender(
      <MemoryRouter initialEntries={['/403']}>
        <ForbiddenPage variant="page" fallbackHref="/app/orders" />
      </MemoryRouter>,
    );

    await user.click(
      screen.getByRole('button', { name: /Quay lại trang trước/i }),
    );
    expect(mockNavigate).toHaveBeenCalledWith('/app/orders');
  });
});
