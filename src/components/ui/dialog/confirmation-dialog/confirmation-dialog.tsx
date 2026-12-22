import * as React from 'react';
import { useEffect } from 'react';

import {
  AlertTriangle,
  CheckCircle2,
  CircleAlert,
  Info,
  X,
} from 'lucide-react';

import { useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';
import { useDisclosure } from '@/hooks/use-disclosure';
import { Button } from '@/components/ui/button';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../dialog';

export type ConfirmationDialogIcon = 'danger' | 'success' | 'warning' | 'info';

const ICON_TONE_STYLES: Record<
  ConfirmationDialogIcon,
  {
    outerRing: string;
    innerCircle: string;
    IconComponent: React.ComponentType<{ className?: string }>;
  }
> = {
  danger: {
    outerRing: 'bg-rose-500/10 dark:bg-rose-500/15',
    innerCircle:
      'bg-rose-500/15 text-rose-600 dark:bg-rose-500/25 dark:text-rose-400',
    IconComponent: CircleAlert,
  },
  success: {
    outerRing: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    innerCircle:
      'bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/25 dark:text-emerald-400',
    IconComponent: CheckCircle2,
  },
  warning: {
    outerRing: 'bg-[#C59B27]/12 dark:bg-[#C59B27]/18',
    innerCircle:
      'bg-[#C59B27]/20 text-[#B4831E] dark:bg-[#C59B27]/30 dark:text-[#E5C158]',
    IconComponent: AlertTriangle,
  },
  info: {
    outerRing: 'bg-sky-500/10 dark:bg-sky-500/15',
    innerCircle:
      'bg-sky-500/15 text-sky-600 dark:bg-sky-500/25 dark:text-sky-400',
    IconComponent: Info,
  },
};

export type ConfirmationDialogProps = {
  triggerButton?: React.ReactElement;
  confirmButton: React.ReactElement<{ className?: string }>;
  title: string;
  body?: React.ReactNode;
  cancelButtonText?: string;
  icon?: ConfirmationDialogIcon;
  customIcon?: React.ReactNode;
  isDone?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  preventClose?: boolean;
  children?: React.ReactNode;
  contentClassName?: string;
};

export const ConfirmationDialog = ({
  triggerButton,
  confirmButton,
  title,
  body,
  cancelButtonText,
  icon = 'danger',
  customIcon,
  isDone = false,
  open,
  onOpenChange,
  preventClose = false,
  children,
  contentClassName,
}: ConfirmationDialogProps) => {
  const { t } = useI18n();
  const {
    isOpen: disclosureOpen,
    open: openDisclosure,
    close: closeDisclosure,
  } = useDisclosure();
  const cancelButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const isControlled = open !== undefined;
  const resolvedOpen = isControlled ? open : disclosureOpen;

  useEffect(() => {
    if (!isControlled && isDone) {
      closeDisclosure();
    }
  }, [isControlled, isDone, closeDisclosure]);

  const handleOpenChange = (nextOpen: boolean): void => {
    if (!nextOpen && preventClose) return;
    if (isControlled) {
      onOpenChange?.(nextOpen);
      return;
    }
    if (nextOpen) {
      openDisclosure();
    } else {
      closeDisclosure();
    }
  };

  const handleClose = (): void => {
    handleOpenChange(false);
  };

  const tone = ICON_TONE_STYLES[icon];
  const ToneIcon = tone.IconComponent;
  const resolvedCancelText = cancelButtonText ?? t('common.cancel');
  const styledConfirmButton = React.cloneElement(confirmButton, {
    className: cn(
      confirmButton.props.className,
      'h-11 w-full rounded-xl text-sm font-semibold shadow-xs',
    ),
  });

  return (
    <Dialog open={resolvedOpen} onOpenChange={handleOpenChange}>
      {triggerButton && <DialogTrigger asChild>{triggerButton}</DialogTrigger>}
      <DialogContent
        className={cn(
          'w-[calc(100%-2rem)] max-w-105 gap-0 rounded-3xl border border-slate-200/80 bg-card px-6 pt-8 pb-6 shadow-[0_24px_60px_-16px_rgba(15,23,42,0.22)] ring-8 ring-white/55 sm:max-w-105 sm:px-8 sm:pt-9 sm:pb-7 dark:border-slate-800 dark:ring-slate-900/55',
          contentClassName,
        )}
      >
        <button
          type="button"
          onClick={handleClose}
          disabled={preventClose}
          aria-label={t('common.close')}
          className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-40 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              'flex size-16 items-center justify-center rounded-full',
              tone.outerRing,
            )}
          >
            <div
              className={cn(
                'flex size-11 items-center justify-center rounded-full',
                tone.innerCircle,
              )}
            >
              {customIcon ?? <ToneIcon className="size-6" aria-hidden="true" />}
            </div>
          </div>

          <DialogTitle className="mt-4 text-center text-lg leading-snug font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </DialogTitle>

          {body ? (
            <DialogDescription className="mt-2 max-w-[36ch] text-center text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {body}
            </DialogDescription>
          ) : (
            <DialogDescription className="sr-only">{title}</DialogDescription>
          )}
        </div>

        {children && <div className="mt-5 w-full text-left">{children}</div>}

        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <Button
            ref={cancelButtonRef}
            type="button"
            variant="outline"
            disabled={preventClose}
            onClick={handleClose}
            className="h-11 w-full rounded-xl border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-none hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {resolvedCancelText}
          </Button>
          {styledConfirmButton}
        </div>
      </DialogContent>
    </Dialog>
  );
};
