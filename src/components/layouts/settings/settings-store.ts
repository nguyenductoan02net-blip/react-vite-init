import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  DEFAULT_THEME,
  THEME_COOKIE_NAME,
  THEME_MODES,
  type ThemeMode,
} from './setting';

export { DEFAULT_THEME, THEME_COOKIE_NAME, THEME_MODES, type ThemeMode };

export type FontFamilyId =
  | 'inter'
  | 'roboto'
  | 'open-sans'
  | 'be-vietnam-pro'
  | 'system'
  | 'merriweather';

export type FontSizeId = 'sm' | 'md' | 'lg' | 'xl';

export type FontFamilyOption = {
  id: FontFamilyId;
  name: string;
  description: string;
  fontFamily: string;
};

export type FontSizeOption = {
  id: FontSizeId;
  name: string;
  value: string; // in px
  description: string;
};

export const FONT_FAMILIES: FontFamilyOption[] = [
  {
    id: 'inter',
    name: 'Inter',
    description: 'Hiện đại, sắc nét, tối ưu cho giao diện phần mềm (Mặc định)',
    fontFamily:
      "'Inter var', Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: 'roboto',
    name: 'Roboto',
    description: 'Thân thuộc, dễ đọc, khoảng cách ký tự thoáng đãng',
    fontFamily: "'Roboto', 'Helvetica Neue', Arial, sans-serif",
  },
  {
    id: 'open-sans',
    name: 'Open Sans',
    description: 'Mềm mại, tròn trịa, tạo cảm giác dễ chịu cho mắt',
    fontFamily: "'Open Sans', 'Segoe UI', sans-serif",
  },
  {
    id: 'be-vietnam-pro',
    name: 'Be Vietnam Pro',
    description: 'Được thiết kế riêng tối ưu hiển thị dấu tiếng Việt',
    fontFamily: "'Be Vietnam Pro', system-ui, sans-serif",
  },
  {
    id: 'system',
    name: 'Hệ thống (System UI)',
    description: 'Sử dụng font chữ mặc định của hệ điều hành, tải siêu tốc',
    fontFamily:
      "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: 'merriweather',
    name: 'Merriweather (Serif)',
    description:
      'Font chữ có chân sang trọng, thích hợp cho văn bản nghiệm thu',
    fontFamily: "'Merriweather', Georgia, 'Times New Roman', serif",
  },
];

export const FONT_SIZES: FontSizeOption[] = [
  {
    id: 'sm',
    name: 'Nhỏ',
    value: '14px',
    description: 'Hiển thị được nhiều dữ liệu trên bảng tính và danh sách',
  },
  {
    id: 'md',
    name: 'Tiêu chuẩn',
    value: '16px',
    description: 'Cỡ chữ chuẩn của giao diện, cân đối cho mọi màn hình',
  },
  {
    id: 'lg',
    name: 'Lớn',
    value: '18px',
    description: 'Rõ ràng, đọc thoải mái, giảm mỏi mắt khi làm việc lâu',
  },
  {
    id: 'xl',
    name: 'Rất lớn',
    value: '20px',
    description: 'Cỡ chữ lớn tối đa, dễ nhìn cho màn hình độ phân giải cao',
  },
];

export const applyFontSettingsToDocument = (
  familyId: FontFamilyId,
  sizeId: FontSizeId,
) => {
  if (typeof document === 'undefined') return;

  const fontOption =
    FONT_FAMILIES.find((f: FontFamilyOption) => f.id === familyId) ??
    FONT_FAMILIES[0];
  const sizeOption =
    FONT_SIZES.find((s: FontSizeOption) => s.id === sizeId) ?? FONT_SIZES[1];

  const root = document.documentElement;
  root.style.setProperty('--user-font-family', fontOption.fontFamily);
  root.style.setProperty('--user-font-size', sizeOption.value);
  root.setAttribute('data-font', fontOption.id);
  root.setAttribute('data-font-size', sizeOption.id);
};

export const resolveThemeMode = (theme: ThemeMode): 'light' | 'dark' => {
  if (theme === 'dark') return 'dark';
  if (theme === 'light') return 'light';
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
};

export const applyThemeToDocument = (theme: ThemeMode): void => {
  if (typeof document === 'undefined') return;

  const resolved = resolveThemeMode(theme);
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = resolved;
  document.cookie = `${THEME_COOKIE_NAME}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
};

type SettingsState = {
  fontFamily: FontFamilyId;
  fontSize: FontSizeId;
  theme: ThemeMode;
  floatingCollapsed: boolean;
  setFontFamily: (family: FontFamilyId) => void;
  setFontSize: (size: FontSizeId) => void;
  setTheme: (theme: ThemeMode) => void;
  setFloatingCollapsed: (collapsed: boolean) => void;
  resetDefaults: () => void;
  applyToDom: () => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => ({
      fontFamily: 'inter',
      fontSize: 'md',
      theme: DEFAULT_THEME,
      floatingCollapsed: false,
      applyToDom: () => {
        const { fontFamily, fontSize, theme } = get();
        applyFontSettingsToDocument(fontFamily, fontSize);
        applyThemeToDocument(theme ?? DEFAULT_THEME);
      },
      setFontFamily: (fontFamily: FontFamilyId) => {
        set({ fontFamily });
        const { fontSize } = get();
        applyFontSettingsToDocument(fontFamily, fontSize);
      },
      setFontSize: (fontSize: FontSizeId) => {
        set({ fontSize });
        const { fontFamily } = get();
        applyFontSettingsToDocument(fontFamily, fontSize);
      },
      setTheme: (theme: ThemeMode) => {
        set({ theme });
        applyThemeToDocument(theme);
      },
      setFloatingCollapsed: (floatingCollapsed: boolean) => {
        set({ floatingCollapsed });
      },
      resetDefaults: () => {
        set({
          fontFamily: 'inter',
          fontSize: 'md',
          theme: DEFAULT_THEME,
          floatingCollapsed: false,
        });
        applyFontSettingsToDocument('inter', 'md');
        applyThemeToDocument(DEFAULT_THEME);
      },
    }),
    {
      name: 'app-user-settings',
      onRehydrateStorage: () => (state?: SettingsState) => {
        if (state) {
          applyFontSettingsToDocument(state.fontFamily, state.fontSize);
          applyThemeToDocument(state.theme ?? DEFAULT_THEME);
        }
      },
    },
  ),
);
