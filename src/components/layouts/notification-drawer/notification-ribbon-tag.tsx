import * as React from 'react';

import { cn } from '@/utils/cn';

export interface NotificationRibbonTagProps {
  label: string;
  size?: 'sm' | 'md';
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  pressed?: boolean;
}

export const NotificationRibbonTag = ({
  label,
  size = 'md',
  className,
  onClick,
  pressed,
}: NotificationRibbonTagProps) => {
  const baseClassName = cn(
    size === 'sm' ? 'ribbon-tag-sm' : 'ribbon-tag',
    'whitespace-nowrap select-none',
    onClick && 'cursor-pointer hover:-translate-y-px hover:brightness-95',
    className,
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={pressed}
        className={baseClassName}
      >
        {label}
      </button>
    );
  }

  return <span className={baseClassName}>{label}</span>;
};
