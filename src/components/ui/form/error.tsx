import { isTranslationKey, useI18n } from '@/lib/i18n';

export type ErrorProps = {
  errorMessage?: string | null;
};

export const Error = ({ errorMessage }: ErrorProps) => {
  const { t } = useI18n();

  if (!errorMessage) return null;

  const displayMessage = isTranslationKey(errorMessage)
    ? t(errorMessage)
    : errorMessage;

  return (
    <div
      role="alert"
      aria-label={displayMessage}
      className="pt-1 text-xs font-medium text-destructive"
    >
      {displayMessage}
    </div>
  );
};
