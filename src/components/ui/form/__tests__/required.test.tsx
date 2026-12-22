import { describe, expect, it } from 'vitest';

import { rtlRender, screen } from '@/testing/test-utils';

import { Input } from '../input';
import { Label } from '../label';

describe('required asterisk', () => {
  it('Label shows a red asterisk only when required', () => {
    rtlRender(
      <div>
        <Label>Tên</Label>
        <Label required>Quốc gia</Label>
      </div>,
    );

    expect(screen.getByText('Tên')).toHaveTextContent('Tên');
    const requiredLabel = screen.getByText('Quốc gia');
    expect(requiredLabel).toHaveTextContent('Quốc gia*');
    expect(requiredLabel.querySelector('span')).toHaveClass('text-destructive');
  });

  it('Input with required does not set native required attribute', () => {
    rtlRender(
      <Input label="Email" required registration={{ name: 'email' }} />,
    );

    const input = screen.getByRole('textbox');
    expect(input).toBeRequired();
    expect(input).not.toHaveAttribute('required');
  });
});
