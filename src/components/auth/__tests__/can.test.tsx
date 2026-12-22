import { describe, expect, it } from 'vitest';

import { rtlRender, screen } from '@/testing/test-utils';

import { Can } from '../can';

describe('Can Component', () => {
  it('renders children when user has required permission', () => {
    rtlRender(
      <Can permissions={['orders.read', 'orders.create']} permission="orders.create">
        <button type="button">Tạo đơn hàng</button>
      </Can>,
    );

    expect(
      screen.getByRole('button', { name: /Tạo đơn hàng/i }),
    ).toBeInTheDocument();
  });

  it('renders null when user lacks required permission without fallback', () => {
    const { container } = rtlRender(
      <Can permissions={['orders.read']} permission="orders.delete">
        <button type="button">Xóa đơn hàng</button>
      </Can>,
    );

    expect(
      screen.queryByRole('button', { name: /Xóa đơn hàng/i }),
    ).not.toBeInTheDocument();
    expect(container.firstChild).toBeNull();
  });

  it('renders fallback when user lacks required permission', () => {
    rtlRender(
      <Can
        permissions={['orders.read']}
        permission="orders.delete"
        fallback={<span>Không có quyền xóa</span>}
      >
        <button type="button">Xóa đơn hàng</button>
      </Can>,
    );

    expect(
      screen.queryByRole('button', { name: /Xóa đơn hàng/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Không có quyền xóa')).toBeInTheDocument();
  });

  it('handles "any" permissions correctly (OR condition)', () => {
    rtlRender(
      <Can
        permissions={['orders.read']}
        any={['orders.update', 'orders.read']}
      >
        <div>Được phép xem hoặc sửa</div>
      </Can>,
    );

    expect(screen.getByText('Được phép xem hoặc sửa')).toBeInTheDocument();
  });

  it('handles "all" permissions correctly (AND condition)', () => {
    const { rerender } = rtlRender(
      <Can
        permissions={['orders.read']}
        all={['orders.read', 'orders.create']}
        fallback={<span>Thiếu quyền</span>}
      >
        <div>Đủ toàn bộ quyền</div>
      </Can>,
    );

    expect(screen.getByText('Thiếu quyền')).toBeInTheDocument();

    rerender(
      <Can
        permissions={['orders.read', 'orders.create']}
        all={['orders.read', 'orders.create']}
        fallback={<span>Thiếu quyền</span>}
      >
        <div>Đủ toàn bộ quyền</div>
      </Can>,
    );

    expect(screen.getByText('Đủ toàn bộ quyền')).toBeInTheDocument();
  });

  it('supports render prop function pattern', () => {
    rtlRender(
      <Can permissions={['orders.read']} permission="orders.create">
        {(canCreate: boolean) => (
          <button type="button" disabled={!canCreate}>
            {canCreate ? 'Được tạo' : 'Bị khóa'}
          </button>
        )}
      </Can>,
    );

    const button = screen.getByRole('button', { name: 'Bị khóa' });
    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();
  });

  it('grants access when user has wildcard or access.manage permission', () => {
    rtlRender(
      <Can permissions={['*']} permission="any.secret.permission">
        <div>Nội dung đặc quyền</div>
      </Can>,
    );

    expect(screen.getByText('Nội dung đặc quyền')).toBeInTheDocument();
  });
});
