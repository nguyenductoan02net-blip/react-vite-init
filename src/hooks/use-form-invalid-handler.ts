import * as React from 'react';
import type { FieldErrors, FieldValues } from 'react-hook-form';

import { isTranslationKey, useI18n } from '@/lib/i18n';
import { useNotifications } from '@/components/ui/notifications';

export interface CollectedFormErrors {
  messages: string[];
  firstRef: HTMLElement | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isDomElement = (value: unknown): boolean =>
  typeof Element !== 'undefined' && value instanceof Element;

const isHtmlElement = (value: unknown): value is HTMLElement =>
  typeof HTMLElement !== 'undefined' && value instanceof HTMLElement;

/**
 * Thu tháº­p toÃ n bá»™ thÃ´ng bÃ¡o lá»—i vÃ  pháº§n tá»­ DOM Ä‘áº§u tiÃªn bá»‹ lá»—i tá»« cÃ¢y FieldErrors lá»“ng nhau.
 */
export const collectFormErrorMessages = (
  errors: unknown,
): CollectedFormErrors => {
  const messages: string[] = [];
  let firstRef: HTMLElement | null = null;
  const visited = new WeakSet<object>();

  const walk = (node: unknown): void => {
    if (!node || typeof node !== 'object' || isDomElement(node)) {
      return;
    }

    if (visited.has(node)) {
      return;
    }
    visited.add(node);

    if (Array.isArray(node)) {
      node.forEach((item: unknown) => walk(item));
      return;
    }

    if (!isRecord(node)) {
      return;
    }

    if (!firstRef && isHtmlElement(node.ref)) {
      firstRef = node.ref;
    }

    if (typeof node.message === 'string') {
      const trimmed = node.message.trim();
      if (trimmed) {
        messages.push(trimmed);
      }
    }

    Object.entries(node).forEach(([key, value]: [string, unknown]) => {
      if (key === 'ref' || key === 'message' || key === 'type') {
        return;
      }
      walk(value);
    });
  };

  walk(errors);

  return { messages, firstRef };
};

const FOCUSABLE_SELECTOR = 'input, select, textarea, button, [tabindex]';

const scrollToFirstError = (
  formElement: HTMLFormElement | null,
  firstRef: HTMLElement | null,
): void => {
  const container: ParentNode = formElement ?? document;
  const firstAlertOrInvalid = container.querySelector<HTMLElement>(
    '[aria-invalid="true"]:not(.sr-only), [role="alert"]',
  );
  const connectedRef = firstRef?.isConnected ? firstRef : null;
  const target = firstAlertOrInvalid ?? connectedRef;

  if (!target) return;

  if (typeof target.scrollIntoView === 'function') {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (connectedRef && typeof connectedRef.focus === 'function') {
    connectedRef.focus({ preventScroll: true });
    return;
  }

  if (
    target.matches(FOCUSABLE_SELECTOR) &&
    !target.hasAttribute('disabled') &&
    typeof target.focus === 'function'
  ) {
    target.focus({ preventScroll: true });
  }
};

const scheduleScrollToFirstError = (
  formElement: HTMLFormElement | null,
  firstRef: HTMLElement | null,
): void => {
  if (
    typeof window !== 'undefined' &&
    typeof window.requestAnimationFrame === 'function'
  ) {
    window.requestAnimationFrame(() =>
      scrollToFirstError(formElement, firstRef),
    );
    return;
  }
  scrollToFirstError(formElement, firstRef);
};

/**
 * Báº¯n toast cáº£nh bÃ¡o lá»—i validation thá»§ cÃ´ng (form khÃ´ng qua handleSubmit cá»§a RHF hoáº·c setError trong onSubmit)
 * vÃ  cuá»™n tá»›i vÃ¹ng cáº£nh bÃ¡o lá»—i Ä‘áº§u tiÃªn trong form.
 */
export const useNotifyFormValidationError = () => {
  const { t } = useI18n();
  const { addNotification } = useNotifications();

  return React.useCallback(
    (messageOrKey: string, formElement?: HTMLFormElement | null): void => {
      const trimmed = messageOrKey.trim();
      const message = !trimmed
        ? t('common.formValidationErrorDefault')
        : isTranslationKey(trimmed)
          ? t(trimmed)
          : trimmed;

      addNotification({
        type: 'error',
        title: t('common.formValidationErrorTitle'),
        message,
      });

      if (formElement) {
        scheduleScrollToFirstError(formElement, null);
      }
    },
    [addNotification, t],
  );
};

/**
 * Handler dÃ¹ng chung cho onInvalid cá»§a React Hook Form:
 * 1) Hiá»ƒn thá»‹ toast cáº£nh bÃ¡o lá»—i Ä‘áº§u tiÃªn (tá»± dá»‹ch key i18n náº¿u cÃ³).
 * 2) Cuá»™n mÆ°á»£t tá»›i trÆ°á»ng/cáº£nh bÃ¡o lá»—i Ä‘áº§u tiÃªn trong form vÃ  focus vÃ o input náº¿u kháº£ dá»¥ng.
 */
export const useFormInvalidHandler = () => {
  const { t } = useI18n();
  const { addNotification } = useNotifications();

  return React.useCallback(
    <TFieldValues extends FieldValues>(
      errors: FieldErrors<TFieldValues>,
      event?: React.BaseSyntheticEvent,
    ): void => {
      const { messages, firstRef } = collectFormErrorMessages(errors);
      const translatedMessages = Array.from(
        new Set(
          messages.map((msg: string) => (isTranslationKey(msg) ? t(msg) : msg)),
        ),
      );

      let toastMessage: string;
      if (translatedMessages.length === 0) {
        toastMessage = t('common.formValidationErrorDefault');
      } else if (translatedMessages.length === 1) {
        toastMessage = translatedMessages[0];
      } else {
        toastMessage = t('common.formValidationErrorMore', {
          first: translatedMessages[0],
          count: translatedMessages.length - 1,
        });
      }

      addNotification({
        type: 'error',
        title: t('common.formValidationErrorTitle'),
        message: toastMessage,
      });

      const formElement =
        event?.target instanceof HTMLFormElement
          ? event.target
          : event?.target instanceof HTMLElement
            ? event.target.closest('form')
            : null;

      scheduleScrollToFirstError(formElement, firstRef);
    },
    [addNotification, t],
  );
};
