import * as React from 'react';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  en,
  type TranslationDictionary,
  type TranslationKey,
  vi,
} from '@/locales';

export type Locale = 'vi' | 'en';

export const DEFAULT_LOCALE: Locale = 'vi';
export const LOCALE_COOKIE_NAME = 'app_locale';

const resolveTranslation = (
  dictionary: TranslationDictionary,
  key: string,
): string | undefined => {
  const segments = key.split('.');
  let current: unknown = dictionary;

  for (const segment of segments) {
    if (
      current &&
      typeof current === 'object' &&
      segment in (current as Record<string, unknown>)
    ) {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return undefined;
    }
  }

  return typeof current === 'string' ? current : undefined;
};

export const isTranslationKey = (value: string): value is TranslationKey => {
  return resolveTranslation(vi, value) !== undefined;
};

export const translate = (
  locale: Locale,
  key: TranslationKey | string,
  params?: Record<string, string | number>,
): string => {
  const dictionary: TranslationDictionary = locale === 'en' ? en : vi;
  const template =
    resolveTranslation(dictionary, key) ?? resolveTranslation(vi, key) ?? key;

  if (!params) return template;

  return template.replace(
    /\{\{(\w+)\}\}/g,
    (_match: string, paramKey: string) =>
      paramKey in params ? String(params[paramKey]) : '',
  );
};

export const syncLocaleToDom = (locale: Locale) => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
};

type LocaleState = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
};

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set, get) => ({
      locale: DEFAULT_LOCALE,
      setLocale: (locale: Locale) => {
        set({ locale });
        syncLocaleToDom(locale);
      },
      toggleLocale: () => {
        const next: Locale = get().locale === 'vi' ? 'en' : 'vi';
        set({ locale: next });
        syncLocaleToDom(next);
      },
    }),
    {
      name: 'app-locale',
      onRehydrateStorage: () => (state) => {
        if (state) {
          syncLocaleToDom(state.locale);
        }
      },
    },
  ),
);

const LocaleContext = React.createContext<Locale | null>(null);

const emptySubscribe = () => () => {};

export const LocaleProvider = ({
  initialLocale,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) => {
  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  React.useEffect(() => {
    if (initialLocale && useLocaleStore.getState().locale !== initialLocale) {
      useLocaleStore.getState().setLocale(initialLocale);
    } else {
      syncLocaleToDom(useLocaleStore.getState().locale);
    }
  }, [initialLocale]);

  const contextValue = hydrated ? null : (initialLocale ?? DEFAULT_LOCALE);

  return (
    <LocaleContext.Provider value={contextValue}>
      {children}
    </LocaleContext.Provider>
  );
};

export const useI18n = () => {
  const ssrLocale = React.useContext(LocaleContext);
  const storeLocale = useLocaleStore((state: LocaleState) => state.locale);
  const setLocale = useLocaleStore((state: LocaleState) => state.setLocale);
  const toggleLocale = useLocaleStore(
    (state: LocaleState) => state.toggleLocale,
  );

  const locale = ssrLocale ?? storeLocale;

  const t = React.useCallback(
    (key: TranslationKey | string, params?: Record<string, string | number>) =>
      translate(locale, key, params),
    [locale],
  );

  return { locale, setLocale, toggleLocale, t };
};
