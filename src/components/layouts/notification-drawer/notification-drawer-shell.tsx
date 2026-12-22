import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ArrowUp } from 'lucide-react';

import { cn } from '@/utils/cn';

import {
  MAX_NOTIFICATION_WIDTH,
  MIN_NOTIFICATION_WIDTH,
} from './notification-drawer-store';

export interface NotificationDrawerShellProps {
  open: boolean;
  onClose: () => void;
  width: number;
  onWidthChange: (width: number) => void;
  header: React.ReactNode;
  children: React.ReactNode;
  dialogAriaLabel: string;
  resizeAriaLabel: string;
  scrollTopAriaLabel: string;
  className?: string;
}

export const NotificationDrawerShell = ({
  open,
  onClose,
  width,
  onWidthChange,
  header,
  children,
  dialogAriaLabel,
  resizeAriaLabel,
  scrollTopAriaLabel,
  className,
}: NotificationDrawerShellProps) => {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const cleanupResizeRef = useRef<(() => void) | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  if (!open && showScrollTop) {
    setShowScrollTop(false);
  }

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      cleanupResizeRef.current?.();
    };
  }, []);

  const handleResizeStart = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      event.preventDefault();

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const rightOffset = window.innerWidth >= 640 ? 12 : 8;
        const maxWidth = Math.min(
          MAX_NOTIFICATION_WIDTH,
          window.innerWidth - rightOffset * 2,
        );
        const nextWidth = Math.min(
          Math.max(
            window.innerWidth - rightOffset - moveEvent.clientX,
            MIN_NOTIFICATION_WIDTH,
          ),
          maxWidth,
        );
        onWidthChange(nextWidth);
      };

      const stopResize = () => {
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', stopResize);
        cleanupResizeRef.current = null;
      };

      cleanupResizeRef.current = stopResize;
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', stopResize);
    },
    [onWidthChange],
  );

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    setShowScrollTop(event.currentTarget.scrollTop > 100);
  }, []);

  const handleScrollToTop = useCallback(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!open) return null;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 top-14 z-40 bg-slate-950/20 backdrop-blur-[1px] transition-opacity dark:bg-slate-950/50"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dialogAriaLabel}
        style={{ width: `min(calc(100vw - 24px), ${width}px)` }}
        className={cn(
          'fixed top-16 right-2 bottom-2 z-50 flex max-w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl ring-1 ring-slate-900/5 sm:right-3 sm:bottom-3 dark:border-slate-800 dark:bg-slate-900 dark:ring-white/10',
          className,
        )}
      >
        {/* Left drag-to-resize grip */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={resizeAriaLabel}
          onMouseDown={handleResizeStart}
          className="group absolute inset-y-0 left-0 z-30 hidden w-2 cursor-ew-resize items-center justify-center transition-colors hover:bg-blue-500/15 sm:flex"
        >
          <span className="h-12 w-1 rounded-full bg-slate-300 transition-colors group-hover:bg-blue-500 dark:bg-slate-700 dark:group-hover:bg-blue-400" />
        </div>

        {/* Sticky Drawer Header */}
        <div className="shrink-0 border-b border-slate-100 bg-white px-4 pt-3.5 pb-2.5 sm:pr-5 dark:border-slate-800 dark:bg-slate-900">
          {header}
        </div>

        {/* Scrollable Body */}
        <div className="relative min-h-0 flex-1">
          <div
            ref={bodyRef}
            onScroll={handleScroll}
            className="scrollbar-thin h-full overflow-y-auto bg-slate-50/50 dark:bg-slate-950/40"
          >
            {children}
          </div>

          {showScrollTop && (
            <button
              type="button"
              onClick={handleScrollToTop}
              aria-label={scrollTopAriaLabel}
              title={scrollTopAriaLabel}
              className="absolute right-4 bottom-3 z-20 flex size-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition hover:bg-blue-700 active:scale-95"
            >
              <ArrowUp className="size-4" />
            </button>
          )}
        </div>

        {/* Bottom Bounding Frame */}
        <div
          aria-hidden="true"
          className="h-3 shrink-0 border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900"
        />
      </aside>
    </>
  );
};
