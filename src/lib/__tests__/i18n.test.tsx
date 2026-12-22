import { beforeEach, describe, expect, it } from 'vitest';

import {
  isTranslationKey,
  LocaleProvider,
  translate,
  useI18n,
  useLocaleStore,
} from '@/lib/i18n';
import { act, rtlRender, screen, userEvent } from '@/testing/test-utils';

const TestI18nConsumer = () => {
  const { locale, setLocale, toggleLocale, t } = useI18n();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="label">{t('upload.preview', { index: 2 })}</span>
      <button type="button" onClick={toggleLocale}>
        Toggle
      </button>
      <button type="button" onClick={() => setLocale('en')}>
        Set EN
      </button>
      <button type="button" onClick={() => setLocale('vi')}>
        Set VI
      </button>
    </div>
  );
};

describe('i18n module', () => {
  beforeEach(() => {
    act(() => {
      useLocaleStore.getState().setLocale('vi');
    });
  });

  it('translates keys in vi and en with parameter interpolation', () => {
    expect(translate('vi', 'upload.preview', { index: 3 })).toBe(
      'Ảnh đính kèm 3',
    );
    expect(translate('en', 'upload.preview', { index: 3 })).toBe(
      'Attached image 3',
    );
    expect(translate('en', 'non.existent.key')).toBe('non.existent.key');
  });

  it('checks valid translation keys via isTranslationKey', () => {
    expect(isTranslationKey('common.save')).toBe(true);
    expect(isTranslationKey('validation.required')).toBe(true);
    expect(isTranslationKey('Raw backend message')).toBe(false);
  });

  it('switches locale dynamically in components and syncs document lang', async () => {
    const user = userEvent.setup();
    rtlRender(
      <LocaleProvider initialLocale="vi">
        <TestI18nConsumer />
      </LocaleProvider>,
    );

    expect(screen.getByTestId('locale')).toHaveTextContent('vi');
    expect(screen.getByTestId('label')).toHaveTextContent('Ảnh đính kèm 2');

    await user.click(screen.getByRole('button', { name: 'Toggle' }));

    expect(screen.getByTestId('locale')).toHaveTextContent('en');
    expect(screen.getByTestId('label')).toHaveTextContent('Attached image 2');
    expect(document.documentElement.lang).toBe('en');
  });
});
