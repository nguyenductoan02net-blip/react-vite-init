import { useI18n } from '@/lib/i18n';

import { Button } from '../ui/button';

export const MainErrorFallback = () => {
  const { t } = useI18n();

  return (
    <div
      className="flex h-screen w-screen flex-col items-center justify-center text-red-500"
      role="alert"
    >
      <h2 className="text-lg font-semibold">{t('home.errorTitle')}</h2>
      <Button
        className="mt-4"
        onClick={() => window.location.assign(window.location.origin)}
      >
        {t('home.errorRefresh')}
      </Button>
    </div>
  );
};
