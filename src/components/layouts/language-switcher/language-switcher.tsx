import * as React from 'react';

import { Locale, useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';

export type LanguageSwitcherProps = {
  variant?: 'dark' | 'light';
  className?: string;
};

const VietnamFlag = () => (
  <svg
    viewBox="0 0 24 16"
    className="h-3 w-4 shrink-0 rounded-[2px] shadow-2xs"
    aria-hidden="true"
    data-testid="flag-vi"
  >
    <rect width="24" height="16" fill="#DA251D" />
    <polygon
      points="12,3.2 13.47,7.72 18.22,7.72 14.38,10.51 15.85,15.03 12,12.24 8.15,15.03 9.62,10.51 5.78,7.72 10.53,7.72"
      fill="#FFCD00"
    />
  </svg>
);

const EnglishFlag = () => (
  <svg
    viewBox="0 0 24 16"
    className="h-3 w-4 shrink-0 rounded-[2px] shadow-2xs"
    aria-hidden="true"
    data-testid="flag-en"
  >
    <rect width="24" height="16" fill="#012169" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="3.2" />
    <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1.6" />
    <path d="M12,0 V16 M0,8 H24" stroke="#FFFFFF" strokeWidth="5.2" />
    <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="3" />
  </svg>
);

const LOCALE_OPTIONS: Array<{
  value: Locale;
  label: string;
  nameKey: 'common.vietnamese' | 'common.english';
  flag: React.ReactNode;
}> = [
  {
    value: 'vi',
    label: 'VI',
    nameKey: 'common.vietnamese',
    flag: <VietnamFlag />,
  },
  {
    value: 'en',
    label: 'EN',
    nameKey: 'common.english',
    flag: <EnglishFlag />,
  },
];

export const LanguageSwitcher = ({
  variant = 'light',
  className,
}: LanguageSwitcherProps) => {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className={cn(
        'inline-flex items-center gap-1 rounded-lg border p-0.5 text-xs font-medium',
        variant === 'dark'
          ? 'border-slate-700 bg-[#222f42] text-slate-300'
          : 'border-border bg-muted/60 text-muted-foreground',
        className,
      )}
    >
      {LOCALE_OPTIONS.map((option) => {
        const isActive = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-label={t(option.nameKey)}
            aria-pressed={isActive}
            title={t(option.nameKey)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[11px] leading-none font-semibold transition-colors',
              isActive
                ? variant === 'dark'
                  ? 'bg-white/15 text-white shadow-xs ring-1 ring-[#C59B27]/70'
                  : 'bg-background text-foreground shadow-xs'
                : variant === 'dark'
                  ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                  : 'text-muted-foreground hover:bg-background/60 hover:text-foreground',
            )}
          >
            {option.flag}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};
