import { useEffect, useState, useSyncExternalStore } from 'react';

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Languages,
  type LucideIcon,
  Monitor,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Type,
} from 'lucide-react';

import { Locale, useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { TranslationKey } from '@/locales';

import { SettingsDialogProps } from './setting';
import {
  applyThemeToDocument,
  FONT_FAMILIES,
  FONT_SIZES,
  type FontFamilyId,
  type FontFamilyOption,
  type FontSizeId,
  type FontSizeOption,
  type ThemeMode,
  useSettings,
} from './settings-store';

const FONT_DESC_KEYS: Record<FontFamilyId, TranslationKey> = {
  inter: 'settings.fonts.inter',
  roboto: 'settings.fonts.roboto',
  'open-sans': 'settings.fonts.openSans',
  'be-vietnam-pro': 'settings.fonts.beVietnamPro',
  system: 'settings.fonts.systemDesc',
  merriweather: 'settings.fonts.merriweatherDesc',
};

const SIZE_NAME_KEYS: Record<FontSizeId, TranslationKey> = {
  sm: 'settings.fontSizes.smName',
  md: 'settings.fontSizes.mdName',
  lg: 'settings.fontSizes.lgName',
  xl: 'settings.fontSizes.xlName',
};

const LOCALE_OPTIONS: Array<{
  value: Locale;
  labelKey: TranslationKey;
  code: string;
}> = [
  { value: 'vi', labelKey: 'settings.languageVi', code: 'VI' },
  { value: 'en', labelKey: 'settings.languageEn', code: 'EN' },
];

const THEME_OPTIONS: Array<{
  value: ThemeMode;
  labelKey: TranslationKey;
  descKey: TranslationKey;
  icon: LucideIcon;
}> = [
  {
    value: 'light',
    labelKey: 'settings.themes.light',
    descKey: 'settings.themes.lightDesc',
    icon: Sun,
  },
  {
    value: 'dark',
    labelKey: 'settings.themes.dark',
    descKey: 'settings.themes.darkDesc',
    icon: Moon,
  },
  {
    value: 'system',
    labelKey: 'settings.themes.system',
    descKey: 'settings.themes.systemDesc',
    icon: Monitor,
  },
];

const subscribeNoop = (): (() => void) => () => {};

export const SettingsInitializer = () => {
  const applyToDom = useSettings((state) => state.applyToDom);
  const theme = useSettings((state) => state.theme);

  useEffect(() => {
    applyToDom();
  }, [applyToDom]);

  useEffect(() => {
    if (
      theme !== 'system' ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      applyThemeToDocument('system');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [theme]);

  return null;
};

export const SettingsDialog = ({
  open,
  onOpenChange,
  trigger,
  floating = false,
}: SettingsDialogProps) => {
  const {
    fontFamily,
    fontSize,
    theme,
    floatingCollapsed,
    setFontFamily,
    setFontSize,
    setTheme,
    setFloatingCollapsed,
    resetDefaults,
  } = useSettings();
  const { locale, setLocale, t } = useI18n();

  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const isFloatingCollapsed = isHydrated && floatingCollapsed;

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setIsOpen = isControlled
    ? (onOpenChange ?? (() => {}))
    : setInternalOpen;

  const currentSizeOption =
    FONT_SIZES.find((s: FontSizeOption) => s.id === fontSize) ?? FONT_SIZES[1];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : floating ? (
        isFloatingCollapsed ? (
          <button
            type="button"
            onClick={() => setFloatingCollapsed(false)}
            aria-label={t('settings.showFloating')}
            title={t('settings.showFloating')}
            className="fixed right-0 bottom-4 z-40 flex h-10 w-7 cursor-pointer items-center justify-center rounded-l-full border border-r-0 border-border bg-card/95 pl-0.5 text-muted-foreground shadow-lg backdrop-blur-sm transition-all hover:w-8 hover:border-[#C59B27] hover:bg-card hover:text-[#C59B27] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ChevronLeft className="size-4 shrink-0" />
          </button>
        ) : (
          <div
            data-testid="floating-settings-dock"
            className="fixed right-4 bottom-4 z-40 inline-flex h-10 items-center overflow-hidden rounded-full border border-border bg-card/95 text-foreground shadow-lg backdrop-blur-sm transition-all hover:border-[#C59B27] hover:bg-card"
          >
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label={t('settings.triggerLabel')}
                title={t('settings.triggerLabel')}
                className="flex h-full cursor-pointer items-center gap-2 pr-2.5 pl-3.5 text-foreground transition-colors hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
              >
                <SlidersHorizontal className="size-4 shrink-0 text-[#C59B27]" />
                <span className="hidden text-xs font-semibold sm:inline">
                  {t('settings.triggerLabel')}
                </span>
              </button>
            </DialogTrigger>
            <span className="h-5 w-px shrink-0 bg-border" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setFloatingCollapsed(true)}
              aria-label={t('settings.hideFloating')}
              title={t('settings.hideFloating')}
              className="flex h-full w-8 shrink-0 cursor-pointer items-center justify-center pr-0.5 text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
            >
              <ChevronRight className="size-4 shrink-0" />
            </button>
          </div>
        )
      ) : (
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            aria-label={t('settings.triggerLabel')}
            title={t('settings.triggerLabel')}
            className="flex items-center gap-2"
          >
            <SlidersHorizontal className="size-4 shrink-0" />
            <span>{t('settings.triggerLabel')}</span>
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <SlidersHorizontal className="size-5 text-primary" />
            {t('settings.title')}
          </DialogTitle>
          <DialogDescription>{t('settings.description')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Ngôn ngữ hiển thị */}
          <div>
            <div className="flex items-center gap-2">
              <Languages className="size-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {t('settings.languageSection')}
              </span>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              {t('settings.languageDesc')}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {LOCALE_OPTIONS.map(
                (option: {
                  value: Locale;
                  labelKey: TranslationKey;
                  code: string;
                }) => {
                  const isSelected = locale === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setLocale(option.value)}
                      aria-pressed={isSelected}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border bg-card hover:border-primary/40 hover:bg-accent/40',
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground">
                          {option.code}
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {t(option.labelKey)}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </span>
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          {/* Chế độ giao diện (Sáng / Tối / Hệ thống) */}
          <div>
            <div className="flex items-center gap-2">
              <Sun className="size-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {t('settings.themeSection')}
              </span>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              {t('settings.themeDesc')}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {THEME_OPTIONS.map(
                (option: {
                  value: ThemeMode;
                  labelKey: TranslationKey;
                  descKey: TranslationKey;
                  icon: LucideIcon;
                }) => {
                  const isSelected = theme === option.value;
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTheme(option.value)}
                      aria-pressed={isSelected}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                          : 'border-border bg-card hover:border-primary/40 hover:bg-accent/40',
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            'flex size-8 shrink-0 items-center justify-center rounded-lg',
                            isSelected
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground',
                          )}
                        >
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-foreground">
                            {t(option.labelKey)}
                          </div>
                          <div className="truncate text-xs text-muted-foreground">
                            {t(option.descKey)}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <span className="ml-2 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </span>
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          {/* Section 1: Chọn Font chữ */}
          <div>
            <div className="flex items-center gap-2">
              <Type className="size-4 text-primary" />
              <label className="text-sm font-semibold text-foreground">
                {t('settings.fontSection')}
              </label>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              {t('settings.fontDesc')}
            </p>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FONT_FAMILIES.map((item: FontFamilyOption) => {
                const isSelected = fontFamily === item.id;
                const displayName =
                  item.id === 'system'
                    ? t('settings.fonts.systemName')
                    : item.id === 'merriweather'
                      ? t('settings.fonts.merriweatherName')
                      : item.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFontFamily(item.id)}
                    style={{ fontFamily: item.fontFamily }}
                    className={cn(
                      'relative flex flex-col items-start rounded-xl border p-3.5 text-left transition-all',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : 'border-border bg-card hover:border-primary/40 hover:bg-accent/40',
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-base font-semibold text-foreground">
                        {displayName}
                      </span>
                      {isSelected && (
                        <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                          <Check className="size-3" />
                        </span>
                      )}
                    </div>
                    <p
                      style={{ fontFamily: 'var(--font-sans)' }}
                      className="mt-1 line-clamp-2 text-xs text-muted-foreground"
                    >
                      {t(FONT_DESC_KEYS[item.id])}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Chọn cỡ chữ */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">
                {t('settings.fontSizeSection')}
              </label>
              <span className="text-xs font-medium text-primary">
                {t(SIZE_NAME_KEYS[currentSizeOption.id])} (
                {currentSizeOption.value})
              </span>
            </div>
            <p className="mb-3 text-xs text-muted-foreground">
              {t('settings.fontSizeDesc')}
            </p>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FONT_SIZES.map((item: FontSizeOption) => {
                const isSelected = fontSize === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFontSize(item.id)}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-xl border px-2 py-3 text-center transition-all',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border bg-card text-foreground hover:bg-accent',
                    )}
                  >
                    <span
                      style={{ fontSize: item.value }}
                      className="mb-1.5 leading-none font-bold"
                    >
                      Aa
                    </span>
                    <span className="text-xs font-medium">
                      {t(SIZE_NAME_KEYS[item.id])}
                    </span>
                    <span
                      className={cn(
                        'text-[10px]',
                        isSelected
                          ? 'text-primary-foreground/80'
                          : 'text-muted-foreground',
                      )}
                    >
                      {item.value}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between sm:gap-0">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetDefaults}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            <span>{t('settings.resetDefaults')}</span>
          </Button>

          <Button type="button" onClick={() => setIsOpen(false)}>
            {t('settings.applyAndClose')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
