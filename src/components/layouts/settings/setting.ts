export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_COOKIE_NAME = 'app_theme';
export const DEFAULT_THEME: ThemeMode = 'light';
export const THEME_MODES: readonly ThemeMode[] = ['light', 'dark', 'system'];

export type SettingsDialogProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  floating?: boolean;
};
