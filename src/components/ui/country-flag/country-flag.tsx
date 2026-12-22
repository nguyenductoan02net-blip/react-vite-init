import { Globe } from 'lucide-react';

import { cn } from '@/utils/cn';

export interface CountryFlagProps {
  code?: string | null;
  name?: string;
  className?: string;
}

export const CountryFlag = ({ code, name, className }: CountryFlagProps) => {
  const normalizedCode = code?.trim().toLowerCase() ?? '';

  if (!/^[a-z]{2}$/.test(normalizedCode)) {
    return (
      <span
        data-testid="country-flag-fallback"
        className={cn(
          'flex h-8 w-11 shrink-0 items-center justify-center rounded-md bg-slate-200 text-slate-500 dark:bg-slate-800',
          className,
        )}
      >
        <Globe className="size-4" />
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w80/${normalizedCode}.png`}
      alt={name?.trim() || normalizedCode.toUpperCase()}
      loading="lazy"
      className={cn(
        'h-8 w-11 shrink-0 rounded-md border border-slate-200 object-cover shadow-2xs dark:border-slate-700',
        className,
      )}
    />
  );
};
