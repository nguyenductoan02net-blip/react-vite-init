import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/utils/cn';

const icons = {
  success: (
    <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
  ),
  warning: (
    <AlertTriangle className="size-5 shrink-0 text-amber-500 dark:text-amber-400" />
  ),
  error: (
    <AlertCircle className="size-5 shrink-0 text-rose-600 dark:text-rose-400" />
  ),
  info: (
    <Info className="size-5 shrink-0 text-sky-600 dark:text-sky-400" />
  ),
};

const toastTheme = {
  success: {
    container:
      'border-emerald-500/30 bg-card text-foreground shadow-lg dark:border-emerald-500/40 dark:bg-card',
    title: 'text-foreground font-semibold',
    message: 'text-muted-foreground',
    close: 'text-muted-foreground hover:text-foreground',
  },
  warning: {
    container:
      'border-amber-500/30 bg-card text-foreground shadow-lg dark:border-amber-500/40 dark:bg-card',
    title: 'text-foreground font-semibold',
    message: 'text-muted-foreground',
    close: 'text-muted-foreground hover:text-foreground',
  },
  error: {
    container:
      'border-rose-500/30 bg-card text-foreground shadow-lg dark:border-rose-500/40 dark:bg-card',
    title: 'text-foreground font-semibold',
    message: 'text-muted-foreground',
    close: 'text-muted-foreground hover:text-foreground',
  },
  info: {
    container:
      'border-sky-500/30 bg-card text-foreground shadow-lg dark:border-sky-500/40 dark:bg-card',
    title: 'text-foreground font-semibold',
    message: 'text-muted-foreground',
    close: 'text-muted-foreground hover:text-foreground',
  },
};

export type NotificationProps = {
  notification: {
    id: string;
    type: keyof typeof icons;
    title: string;
    message?: string;
    duration?: number;
  };
  onDismiss: (id: string) => void;
};

export const Notification = ({
  notification: { id, type, title, message, duration = 5000 },
  onDismiss,
}: NotificationProps) => {
  const theme = toastTheme[type];

  React.useEffect(() => {
    if (duration === 0) return;

    const timer = setTimeout(() => {
      onDismiss(id);
    }, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [id, onDismiss, duration]);

  return (
    <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
      <div
        role="alert"
        aria-label={title}
        className={cn(
          'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-card p-4 shadow-xl transition-all',
          theme.container,
        )}
      >
        <div className="mt-0.5">{icons[type]}</div>

        <div className="min-w-0 flex-1">
          <p className={cn('text-sm leading-5 font-semibold text-foreground', theme.title)}>
            {title}
          </p>
          {message && (
            <p className={cn('mt-1 text-xs leading-normal text-muted-foreground', theme.message)}>
              {message}
            </p>
          )}
        </div>

        <button
          type="button"
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-md p-1 transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
            theme.close,
          )}
          onClick={() => {
            onDismiss(id);
          }}
        >
          <span className="sr-only">Close</span>
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
