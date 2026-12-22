import { renderHook, act } from '@testing-library/react';
import * as React from 'react';

import {
  useFilters,
  useFiltersStore,
  FilterProvider,
  useFilterContext,
} from '../use-filters';

describe('useFilters hook', () => {
  beforeEach(() => {
    act(() => {
      useFiltersStore.setState({ filtersMap: {}, configsMap: {} });
    });
    window.localStorage.clear();
  });

  test('nên khởi tạo filter với giá trị mặc định ban đầu', () => {
    const { result } = renderHook(() =>
      useFilters({
        key: 'test-1',
        initialFilters: { search: 'init', page: 1 },
      }),
    );

    expect(result.current.filter).toEqual({ search: 'init', page: 1 });
    expect(result.current.filters).toEqual({ search: 'init', page: 1 });
  });

  test('nên cập nhật 1 trường filter qua setFilter(field, value)', () => {
    const { result } = renderHook(() =>
      useFilters<{ search: string; page: number }>({
        key: 'test-2',
        initialFilters: { search: '', page: 1 },
      }),
    );

    act(() => {
      result.current.setFilter('search', 'hello');
    });

    expect(result.current.filter.search).toBe('hello');
    expect(result.current.filter.page).toBe(1);
  });

  test('nên cập nhật nhiều trường qua setFilter(object) và setFilters', () => {
    const { result } = renderHook(() =>
      useFilters<{ search: string; page: number; status: string }>({
        key: 'test-3',
        initialFilters: { search: '', page: 1, status: 'all' },
      }),
    );

    act(() => {
      result.current.setFilter({ search: 'keyword', page: 2 });
    });

    expect(result.current.filter).toEqual({
      search: 'keyword',
      page: 2,
      status: 'all',
    });

    act(() => {
      result.current.setFilters({ status: 'completed' });
    });

    expect(result.current.filter.status).toBe('completed');
  });

  test('nên hỗ trợ functional updater qua setFilter(updater)', () => {
    const { result } = renderHook(() =>
      useFilters<{ page: number }>({
        key: 'test-4',
        initialFilters: { page: 1 },
      }),
    );

    act(() => {
      result.current.setFilter((prev) => ({ page: prev.page + 1 }));
    });

    expect(result.current.filter.page).toBe(2);
  });

  test('nên xóa 1 trường qua clearFilter(field)', () => {
    const { result } = renderHook(() =>
      useFilters<{ search?: string; page: number }>({
        key: 'test-5',
        initialFilters: { search: 'test', page: 1 },
      }),
    );

    act(() => {
      result.current.clearFilter('search');
    });

    expect(result.current.filter.search).toBeUndefined();
    expect(result.current.filter.page).toBe(1);
  });

  test('nên reset filter về initialFilters qua resetFilters()', () => {
    const { result } = renderHook(() =>
      useFilters<{ search: string; page: number }>({
        key: 'test-6',
        initialFilters: { search: 'initial', page: 1 },
      }),
    );

    act(() => {
      result.current.setFilter({ search: 'changed', page: 5 });
    });

    expect(result.current.filter.search).toBe('changed');

    act(() => {
      result.current.resetFilters();
    });

    expect(result.current.filter).toEqual({ search: 'initial', page: 1 });
  });

  test('nên lưu và đọc từ localStorage khi persist = true qua Zustand persist', () => {
    const { result } = renderHook(() =>
      useFilters<{ category: string }>({
        key: 'test-persist',
        initialFilters: { category: 'tech' },
        persist: true,
      }),
    );

    act(() => {
      result.current.setFilter('category', 'music');
    });

    const stored = window.localStorage.getItem('app-global-filters');
    expect(stored).toBeTruthy();
    const parsed = JSON.parse(stored || '{}');
    expect(parsed.state.filtersMap['test-persist']).toEqual({
      category: 'music',
    });
  });

  test('chia sẻ state giữa nhiều component gọi cùng key', () => {
    const { result: firstResult } = renderHook(() =>
      useFilters<{ tab: string }>({
        key: 'shared-key',
        initialFilters: { tab: 'overview' },
      }),
    );

    const { result: secondResult } = renderHook(() =>
      useFilters<{ tab: string }>({
        key: 'shared-key',
      }),
    );

    act(() => {
      firstResult.current.setFilter('tab', 'settings');
    });

    expect(secondResult.current.filter.tab).toBe('settings');
  });

  test('hoạt động với FilterProvider và useFilterContext', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <FilterProvider key="context-key" initialFilters={{ status: 'pending' }}>
        {children}
      </FilterProvider>
    );

    const { result } = renderHook(
      () => useFilterContext<{ status: string }>(),
      { wrapper },
    );

    expect(result.current.filter.status).toBe('pending');

    act(() => {
      result.current.setFilter('status', 'approved');
    });

    expect(result.current.filter.status).toBe('approved');
  });
});
