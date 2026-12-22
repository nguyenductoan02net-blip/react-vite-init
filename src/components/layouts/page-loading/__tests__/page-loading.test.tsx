import { describe, expect, test } from 'vitest';

import { rtlRender, screen } from '@/testing/test-utils';

import { PageLoading } from '../page-loading';

describe('PageLoading', () => {
  test('should render loading status for default "page" variant', () => {
    rtlRender(<PageLoading />);

    const statusElement = screen.getByRole('status');
    expect(statusElement).toBeInTheDocument();
    expect(statusElement).toHaveAttribute('data-variant', 'page');
    expect(screen.getByText('Đang tải dữ liệu...')).toBeInTheDocument();
  });

  test('should render loading status for explicit "page" variant', () => {
    rtlRender(<PageLoading variant="page" />);

    const statusElement = screen.getByRole('status');
    expect(statusElement).toBeInTheDocument();
    expect(statusElement).toHaveAttribute('data-variant', 'page');
    expect(screen.getByText('Đang tải dữ liệu...')).toBeInTheDocument();
  });

  test('should render with "dashboard" variant attribute', () => {
    rtlRender(<PageLoading variant="dashboard" />);

    const statusElement = screen.getByRole('status');
    expect(statusElement).toBeInTheDocument();
    expect(statusElement).toHaveAttribute('data-variant', 'dashboard');
    expect(screen.getByText('Đang tải dữ liệu...')).toBeInTheDocument();
  });
});
