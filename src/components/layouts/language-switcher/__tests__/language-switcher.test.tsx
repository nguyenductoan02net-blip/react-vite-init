import { describe, expect, it } from 'vitest';

import { LocaleProvider, useLocaleStore } from '@/lib/i18n';
import { rtlRender, screen, userEvent, within } from '@/testing/test-utils';

import { LanguageSwitcher } from '../language-switcher';

describe('LanguageSwitcher', () => {
  it('toggles between VI and EN and updates pressed state', async () => {
    const user = userEvent.setup();
    rtlRender(
      <LocaleProvider initialLocale="vi">
        <LanguageSwitcher />
      </LocaleProvider>,
    );

    const viButton = screen.getByRole('button', { name: 'Tiếng Việt' });
    const enButton = screen.getByRole('button', { name: 'Tiếng Anh' });

    expect(viButton).toHaveAttribute('aria-pressed', 'true');
    expect(enButton).toHaveAttribute('aria-pressed', 'false');
    expect(within(viButton).getByTestId('flag-vi')).toBeInTheDocument();
    expect(within(enButton).getByTestId('flag-en')).toBeInTheDocument();

    await user.click(enButton);

    expect(useLocaleStore.getState().locale).toBe('en');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Vietnamese' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
