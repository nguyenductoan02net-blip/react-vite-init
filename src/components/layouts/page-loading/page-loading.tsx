import React from 'react';

import loadingAnimationData from '@/assets/loading.json';
import { useI18n } from '@/lib/i18n';

const DotLottieReact = React.lazy(() =>
  import('@lottiefiles/dotlottie-react').then((mod) => ({
    default: mod.DotLottieReact,
  })),
);

type PageLoadingProps = {
  variant?: 'page' | 'dashboard';
};

export const PageLoading: React.FC<PageLoadingProps> = ({
  variant = 'page',
}) => {
  const { t } = useI18n();

  return (
    <div
      role="status"
      aria-label={t('common.loading')}
      data-variant={variant}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/45 backdrop-blur-lg"
    >
      <div
        className="relative flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="flex size-56 items-center justify-center sm:size-64">
          <React.Suspense
            fallback={
              <div className="size-48 animate-pulse rounded-full bg-primary/10" />
            }
          >
            <DotLottieReact
              data={loadingAnimationData}
              loop
              autoplay
              className="size-full"
            />
          </React.Suspense>
        </div>
      </div>

      <div className="relative mt-2 flex flex-col items-center gap-2 text-center">
        <div className="absolute inset-0 -z-10 scale-150 animate-pulse rounded-full bg-linear-to-r from-pink-500/20 via-purple-500/20 to-cyan-500/20 blur-xl" />

        <h3 className="animate-shimmer bg-[linear-gradient(110deg,#ec4899,20%,#c084fc,40%,#38bdf8,60%,#ec4899,80%)] bg-[length:200%_100%] bg-clip-text text-lg font-bold tracking-wider text-transparent drop-shadow-[0_2px_12px_rgba(168,85,247,0.45)] motion-reduce:animate-none sm:text-xl">
          {t('common.loading')}
        </h3>
      </div>
    </div>
  );
};
