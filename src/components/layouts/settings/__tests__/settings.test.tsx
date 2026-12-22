import * as React from 'react';

import { vi } from 'vitest';

import { act, rtlRender, screen, userEvent } from '@/testing/test-utils';

import { SettingsDialog, SettingsInitializer } from '../settings-dialog';
import { useSettings } from '../settings-store';

type MatchMediaMockController = {
  setMatches: (matches: boolean) => void;
  triggerChange: (matches: boolean) => void;
  restore: () => void;
};

const setupMatchMediaMock = (
  initialMatches: boolean,
): MatchMediaMockController => {
  const originalMatchMedia = window.matchMedia;
  let currentMatches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mockMediaQueryList: MediaQueryList = {
    get matches() {
      return currentMatches;
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (
      _type: string,
      listener: EventListenerOrEventListenerObject,
    ) => {
      if (typeof listener === 'function') {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener: (
      _type: string,
      listener: EventListenerOrEventListenerObject,
    ) => {
      if (typeof listener === 'function') {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  };

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn(() => mockMediaQueryList),
  });

  return {
    setMatches: (matches: boolean) => {
      currentMatches = matches;
    },
    triggerChange: (matches: boolean) => {
      currentMatches = matches;
      const event = {
        matches,
        media: '(prefers-color-scheme: dark)',
      } as MediaQueryListEvent;
      listeners.forEach((listener: (evt: MediaQueryListEvent) => void) => {
        listener(event);
      });
    },
    restore: () => {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: originalMatchMedia,
      });
    },
  };
};

describe('SettingsStore', () => {
  let matchMediaController: MatchMediaMockController | null = null;

  beforeEach(() => {
    useSettings.getState().resetDefaults();
  });

  afterEach(() => {
    matchMediaController?.restore();
    matchMediaController = null;
  });

  test('should have default settings including light theme', () => {
    const state = useSettings.getState();
    expect(state.fontFamily).toBe('inter');
    expect(state.fontSize).toBe('md');
    expect(state.theme).toBe('light');
    expect(state.floatingCollapsed).toBe(false);
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  test('should toggle and reset floatingCollapsed state', () => {
    useSettings.getState().setFloatingCollapsed(true);
    expect(useSettings.getState().floatingCollapsed).toBe(true);

    useSettings.getState().resetDefaults();
    expect(useSettings.getState().floatingCollapsed).toBe(false);
  });

  test('should change font family and update document root', () => {
    useSettings.getState().setFontFamily('roboto');
    expect(useSettings.getState().fontFamily).toBe('roboto');

    expect(document.documentElement).toHaveAttribute('data-font', 'roboto');
  });

  test('should change font size and update document root', () => {
    useSettings.getState().setFontSize('lg');
    expect(useSettings.getState().fontSize).toBe('lg');

    expect(document.documentElement).toHaveAttribute('data-font-size', 'lg');
    expect(
      document.documentElement.style.getPropertyValue('--user-font-size'),
    ).toBe('18px');
  });

  test('should switch theme to dark and sync document root and cookie', () => {
    useSettings.getState().setTheme('dark');

    expect(useSettings.getState().theme).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(document.documentElement).toHaveStyle({ colorScheme: 'dark' });
    expect(document.cookie).toContain('app_theme=dark');
  });

  test('should resolve system theme using matchMedia', () => {
    matchMediaController = setupMatchMediaMock(true);

    useSettings.getState().setTheme('system');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement).toHaveAttribute('data-theme', 'system');

    matchMediaController.setMatches(false);
    useSettings.getState().applyToDom();
    expect(document.documentElement).not.toHaveClass('dark');
  });

  test('should reset to default font, size and light theme', () => {
    useSettings.getState().setFontFamily('merriweather');
    useSettings.getState().setFontSize('xl');
    useSettings.getState().setTheme('dark');

    useSettings.getState().resetDefaults();

    expect(useSettings.getState().fontFamily).toBe('inter');
    expect(useSettings.getState().fontSize).toBe('md');
    expect(useSettings.getState().theme).toBe('light');
    expect(document.documentElement).toHaveAttribute('data-font', 'inter');
    expect(document.documentElement).toHaveAttribute('data-font-size', 'md');
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(document.documentElement).not.toHaveClass('dark');
  });
});

describe('SettingsDialog', () => {
  let matchMediaController: MatchMediaMockController | null = null;

  beforeEach(() => {
    useSettings.getState().resetDefaults();
  });

  afterEach(() => {
    matchMediaController?.restore();
    matchMediaController = null;
  });

  test('should open dialog and render theme, font and size options', async () => {
    rtlRender(<SettingsDialog />);

    await userEvent.click(
      screen.getByRole('button', { name: /cài đặt hiển thị/i }),
    );

    expect(
      await screen.findByText('Cài đặt hiển thị & Giao diện'),
    ).toBeInTheDocument();

    // Verify theme options are present
    expect(screen.getByText('Sáng')).toBeInTheDocument();
    expect(screen.getByText('Tối')).toBeInTheDocument();
    expect(screen.getByText('Hệ thống')).toBeInTheDocument();

    // Verify font family options are present
    expect(screen.getByText('Roboto')).toBeInTheDocument();
    expect(screen.getByText('Open Sans')).toBeInTheDocument();

    // Verify font size options are present
    expect(screen.getByText('Nhỏ')).toBeInTheDocument();
    expect(screen.getByText('Tiêu chuẩn')).toBeInTheDocument();
    expect(screen.getByText('Lớn')).toBeInTheDocument();
    expect(screen.getByText('Rất lớn')).toBeInTheDocument();
  });

  test('should update theme to dark when clicked in dialog', async () => {
    rtlRender(<SettingsDialog />);

    await userEvent.click(
      screen.getByRole('button', { name: /cài đặt hiển thị/i }),
    );

    const darkOption = await screen.findByRole('button', {
      name: /dịu mắt ban đêm/i,
    });
    await userEvent.click(darkOption);

    expect(useSettings.getState().theme).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  test('should update font when option clicked in dialog', async () => {
    rtlRender(<SettingsDialog />);

    await userEvent.click(
      screen.getByRole('button', { name: /cài đặt hiển thị/i }),
    );

    const robotoOption = await screen.findByText('Roboto');
    await userEvent.click(robotoOption);

    expect(useSettings.getState().fontFamily).toBe('roboto');
  });

  test('should update root dark class when OS theme changes in system mode', () => {
    matchMediaController = setupMatchMediaMock(false);
    useSettings.getState().setTheme('system');

    rtlRender(<SettingsInitializer />);
    expect(document.documentElement).not.toHaveClass('dark');

    act(() => {
      matchMediaController?.triggerChange(true);
    });
    expect(document.documentElement).toHaveClass('dark');
  });

  test('should render fixed bottom-right floating trigger and open dialog when floating=true', async () => {
    rtlRender(<SettingsDialog floating />);

    const dock = screen.getByTestId('floating-settings-dock');
    expect(dock).toHaveClass('fixed', 'right-4', 'bottom-4');

    const triggerButton = screen.getByRole('button', {
      name: /cài đặt hiển thị/i,
    });
    await userEvent.click(triggerButton);

    expect(
      await screen.findByText('Cài đặt hiển thị & Giao diện'),
    ).toBeInTheDocument();
  });

  test('should collapse floating trigger to corner chevron and expand back on click', async () => {
    rtlRender(<SettingsDialog floating />);

    const collapseButton = screen.getByRole('button', {
      name: /thu gọn thanh cài đặt/i,
    });
    await userEvent.click(collapseButton);

    expect(useSettings.getState().floatingCollapsed).toBe(true);
    expect(
      screen.queryByRole('button', { name: /cài đặt hiển thị/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText('Cài đặt hiển thị & Giao diện'),
    ).not.toBeInTheDocument();

    const expandButton = screen.getByRole('button', {
      name: /mở rộng thanh cài đặt/i,
    });
    expect(expandButton).toHaveClass('fixed', 'right-0', 'bottom-4');

    await userEvent.click(expandButton);

    expect(useSettings.getState().floatingCollapsed).toBe(false);
    expect(
      screen.queryByText('Cài đặt hiển thị & Giao diện'),
    ).not.toBeInTheDocument();

    const restoredTrigger = screen.getByRole('button', {
      name: /cài đặt hiển thị/i,
    });
    expect(restoredTrigger).toBeInTheDocument();

    await userEvent.click(restoredTrigger);
    expect(
      await screen.findByText('Cài đặt hiển thị & Giao diện'),
    ).toBeInTheDocument();
  });
});
