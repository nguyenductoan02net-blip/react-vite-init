import { ArrowLeft, Home, ShieldAlert } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/utils/cn';

export type ForbiddenPageProps = {
  variant?: 'dashboard' | 'page';
  blockedPath?: string;
  fallbackHref?: string;
};

export const ForbiddenPage = ({
  variant = 'dashboard',
  blockedPath,
  fallbackHref = paths.app.dashboard.getHref(),
}: ForbiddenPageProps) => {
  const navigate = useNavigate();
  const { t } = useI18n();

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate(fallbackHref);
  };

  return (
    <section
      role="alert"
      aria-live="polite"
      className={cn(
        'relative flex flex-col items-center justify-center overflow-hidden px-4 py-12 text-center',
        variant === 'page'
          ? 'min-h-screen w-full bg-[#f4f6f8] dark:bg-slate-950'
          : 'min-h-[68vh] w-full rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900',
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-64 rounded-full bg-[#C59B27]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 size-64 rounded-full bg-rose-500/10 blur-3xl"
      />

      <div className="relative z-10 flex max-w-lg flex-col items-center">
        <div className="mb-5 flex size-20 items-center justify-center rounded-2xl border border-[#C59B27]/35 bg-[#182230] text-[#e6bf55] shadow-md dark:bg-[#243347]">
          <ShieldAlert className="size-10" />
        </div>

        <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-mono text-xs font-semibold tracking-wider text-rose-700 uppercase dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
          {t('home.forbiddenBadge')}
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
          {t('home.forbiddenTitle')}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {t('home.forbiddenDesc')}
        </p>

        {blockedPath && (
          <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
            <span className="shrink-0 font-medium">
              {t('home.forbiddenPathLabel')}
            </span>
            <code className="truncate font-mono font-semibold text-slate-800 dark:text-slate-100">
              {blockedPath}
            </code>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="lg"
            onClick={handleGoBack}
            className="gap-2 rounded-xl bg-[#182230] px-5 text-sm font-semibold text-[#e6bf55] shadow-sm hover:bg-[#223145] dark:bg-[#C59B27] dark:text-white dark:hover:bg-[#b0871d]"
          >
            <ArrowLeft className="size-4 shrink-0" />
            <span>{t('home.backPrev')}</span>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="gap-2 rounded-xl border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:border-[#C59B27]/50 hover:text-[#9f7b1b] dark:border-slate-700 dark:text-slate-200 dark:hover:text-[#e6bf55]"
          >
            <Link to={fallbackHref}>
              <Home className="size-4 shrink-0" />
              <span>{t('home.backDashboard')}</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
