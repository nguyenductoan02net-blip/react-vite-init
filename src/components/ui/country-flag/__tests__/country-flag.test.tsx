import { describe, expect, it } from 'vitest';

import { rtlRender, screen } from '@/testing/test-utils';

import { CountryFlag } from '../country-flag';

describe('CountryFlag', () => {
  it('renders flag image from flagcdn for valid ISO2 country codes', () => {
    rtlRender(<CountryFlag code=" vn " name="Việt Nam" />);

    const img = screen.getByRole('img', { name: 'Việt Nam' });
    expect(img).toHaveAttribute('src', 'https://flagcdn.com/w80/vn.png');
  });

  it('defaults alt text to uppercase ISO2 code when name is omitted', () => {
    rtlRender(<CountryFlag code="us" />);

    const img = screen.getByRole('img', { name: 'US' });
    expect(img).toHaveAttribute('src', 'https://flagcdn.com/w80/us.png');
  });

  it('renders fallback globe container when code is invalid or empty', () => {
    rtlRender(<CountryFlag code="VNM" name="Invalid" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByTestId('country-flag-fallback')).toBeInTheDocument();
  });
});
