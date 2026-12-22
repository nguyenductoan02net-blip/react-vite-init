import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { describe, expect, it, vi } from 'vitest';

import { Input } from '@/components/ui/form/input';
import {
  fireEvent,
  rtlRender,
  screen,
  userEvent,
  waitFor,
} from '@/testing/test-utils';

describe('Input', () => {
  it('blocks e, E, +, - and non-numeric paste when type="number" while allowing decimals', async () => {
    const user = userEvent.setup();
    rtlRender(<Input id="amount" type="number" label="Amount" />);

    const input = screen.getByLabelText('Amount') as HTMLInputElement;
    expect(input).toHaveAttribute('step', 'any');
    expect(input).toHaveAttribute('inputMode', 'decimal');

    await user.type(input, 'eE+-12.5');
    expect(input.value).toBe('12.5');

    const badPaste = fireEvent.paste(input, {
      clipboardData: { getData: () => '1e5' },
    });
    expect(badPaste).toBe(false);

    const negPaste = fireEvent.paste(input, {
      clipboardData: { getData: () => '-50' },
    });
    expect(negPaste).toBe(false);

    const goodPaste = fireEvent.paste(input, {
      clipboardData: { getData: () => '99.25' },
    });
    expect(goodPaste).toBe(true);
  });

  it('allows negative sign when allowNegative is true while still blocking e/E/+', async () => {
    const user = userEvent.setup();
    rtlRender(
      <Input id="delta" type="number" allowNegative label="Adjustment" />,
    );

    const input = screen.getByLabelText('Adjustment') as HTMLInputElement;
    await user.type(input, '-e+15.5');
    expect(input.value).toBe('-15.5');

    const negPaste = fireEvent.paste(input, {
      clipboardData: { getData: () => '-12.5' },
    });
    expect(negPaste).toBe(true);
  });

  it('allows normal string input untouched when type is not number', async () => {
    const user = userEvent.setup();
    rtlRender(<Input id="note" type="text" label="Note" />);

    const input = screen.getByLabelText('Note') as HTMLInputElement;
    expect(input).not.toHaveAttribute('step');

    await user.type(input, 'abc-e+123');
    expect(input.value).toBe('abc-e+123');
  });

  it('types single digit without duplication across uncontrolled, controlled, and RHF+useWatch modes', async () => {
    const user = userEvent.setup();

    // 1. Standalone uncontrolled
    const { unmount: unmountUncontrolled } = rtlRender(
      <Input id="single-uncontrolled" formatNumber label="Uncontrolled" />,
    );
    const uncontrolledInput = screen.getByLabelText(
      'Uncontrolled',
    ) as HTMLInputElement;
    await user.type(uncontrolledInput, '1');
    expect(uncontrolledInput.value).toBe('1');
    expect(uncontrolledInput.value).toHaveLength(1);
    await user.type(uncontrolledInput, '5');
    expect(uncontrolledInput.value).toBe('15');
    await user.type(uncontrolledInput, '0');
    expect(uncontrolledInput.value).toBe('150');
    unmountUncontrolled();

    // 2. Controlled value + onChange
    const emittedControlled: string[] = [];
    const ControlledHarness = () => {
      const [val, setVal] = React.useState<string>('');
      return (
        <Input
          id="single-controlled"
          formatNumber
          label="Controlled"
          value={val}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            emittedControlled.push(e.target.value);
            setVal(e.target.value);
          }}
        />
      );
    };
    const { unmount: unmountControlled } = rtlRender(<ControlledHarness />);
    const controlledInput = screen.getByLabelText(
      'Controlled',
    ) as HTMLInputElement;
    await user.type(controlledInput, '1');
    expect(controlledInput.value).toBe('1');
    expect(emittedControlled).toEqual(['1']);
    await user.type(controlledInput, '5');
    expect(controlledInput.value).toBe('15');
    expect(emittedControlled).toEqual(['1', '15']);
    unmountControlled();

    // 3. React Hook Form register + useWatch (re-renders parent on each keystroke)
    const RhfWatchHarness = () => {
      const { register, control } = useForm<{ price: string }>({
        defaultValues: { price: '' },
      });
      const watched = useWatch({ control, name: 'price' });
      return (
        <div>
          <Input
            id="single-rhf"
            formatNumber
            label="RHF Watch"
            registration={register('price')}
          />
          <span data-testid="watched-val">{watched}</span>
        </div>
      );
    };
    rtlRender(<RhfWatchHarness />);
    const rhfInput = screen.getByLabelText('RHF Watch') as HTMLInputElement;
    await user.type(rhfInput, '1');
    expect(rhfInput.value).toBe('1');
    expect(screen.getByTestId('watched-val')).toHaveTextContent('1');
    await user.type(rhfInput, '0');
    expect(rhfInput.value).toBe('10');
    expect(screen.getByTestId('watched-val')).toHaveTextContent('10');
  });

  it('formats numbers with Vietnamese separators (1.000.000,01) by default and handles leading/trailing/multiple commas', async () => {
    const user = userEvent.setup();
    const emitted: string[] = [];

    const ControlledVnHarness = () => {
      const [val, setVal] = React.useState<string>('');
      return (
        <Input
          id="vn-default"
          formatNumber
          label="VN Price"
          value={val}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            emitted.push(e.target.value);
            setVal(e.target.value);
          }}
        />
      );
    };

    rtlRender(<ControlledVnHarness />);
    const input = screen.getByLabelText('VN Price') as HTMLInputElement;
    expect(input).toHaveAttribute('inputMode', 'decimal');

    await user.type(input, '1000000');
    expect(input.value).toBe('1.000.000');
    expect(emitted[emitted.length - 1]).toBe('1000000');

    // Manual thousand separator key '.' is blocked so it cannot corrupt integer grouping
    await user.type(input, '.');
    expect(input.value).toBe('1.000.000');

    // Decimal ',' and decimal digits
    await user.type(input, ',019');
    expect(input.value).toBe('1.000.000,01');
    expect(emitted[emitted.length - 1]).toBe('1000000.01');

    // Second comma is blocked
    await user.type(input, ',5');
    expect(input.value).toBe('1.000.000,01');

    // Trailing comma stripped on blur
    await user.clear(input);
    await user.type(input, '250000,');
    expect(input.value).toBe('250.000,');
    fireEvent.blur(input);
    expect(input.value).toBe('250.000');
    expect(emitted[emitted.length - 1]).toBe('250000');

    // Leading comma normalizes to 0,
    await user.clear(input);
    await user.type(input, ',01');
    expect(input.value).toBe('0,01');
    expect(emitted[emitted.length - 1]).toBe('0.01');

    // Paste validation
    const badPaste = fireEvent.paste(input, {
      clipboardData: { getData: () => 'abc' },
    });
    expect(badPaste).toBe(false);

    const formattedPaste = fireEvent.paste(input, {
      clipboardData: { getData: () => '1.000.000,01' },
    });
    expect(formattedPaste).toBe(true);
  });

  it('handles cursor-aware Backspace, Delete, middle insertion, maxDecimals: 0, allowNegative, and IME composition', async () => {
    const user = userEvent.setup();
    rtlRender(<Input id="cursor-test" formatNumber label="Cursor Input" />);
    const input = screen.getByLabelText('Cursor Input') as HTMLInputElement;

    await user.type(input, '12345');
    expect(input.value).toBe('12.345');

    // Backspace right after '.' (pos 3) deletes '2' -> '1.345'
    input.focus();
    input.setSelectionRange(3, 3);
    await user.keyboard('{Backspace}');
    expect(input.value).toBe('1.345');

    // Reset to '12.345', Delete right before '.' (pos 2) deletes '3' -> '1.245'
    await user.clear(input);
    await user.type(input, '12345');
    expect(input.value).toBe('12.345');
    input.focus();
    input.setSelectionRange(2, 2);
    await user.keyboard('{Delete}');
    expect(input.value).toBe('1.245');

    // Middle-of-string digit insertion keeps accurate digits without duplicating
    await user.clear(input);
    await user.type(input, '1245');
    expect(input.value).toBe('1.245');
    input.focus();
    input.setSelectionRange(3, 3); // '1.2|45'
    await user.keyboard('3');
    expect(input.value).toBe('12.345');

    // IME composition sequence commits once without duplicating
    await user.clear(input);
    input.focus();
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: '1' } });
    expect(input.value).toBe('1');
    fireEvent.compositionEnd(input, { target: { value: '1' } });
    expect(input.value).toBe('1');

    // maxDecimals: 0 integer-only mode blocks decimal ','
    rtlRender(
      <Input
        id="int-only"
        formatNumber={{ maxDecimals: 0 }}
        label="Integer Only"
      />,
    );
    const intInput = screen.getByLabelText('Integer Only') as HTMLInputElement;
    await user.type(intInput, '1000000,5');
    expect(intInput.value).toBe('10.000.005');

    // allowNegative + blur cleanup for lone '-'
    rtlRender(
      <Input id="neg-vn" formatNumber allowNegative label="Negative VN" />,
    );
    const negInput = screen.getByLabelText('Negative VN') as HTMLInputElement;
    await user.type(negInput, '-');
    expect(negInput.value).toBe('-');
    fireEvent.blur(negInput);
    expect(negInput.value).toBe('');

    await user.type(negInput, '-1000000,01');
    expect(negInput.value).toBe('-1.000.000,01');
  });

  it('supports custom formatNumber options and controlled value/onChange with canonical output', async () => {
    const user = userEvent.setup();
    const emitted: string[] = [];

    const ControlledHarness = () => {
      const [val, setVal] = React.useState<string>('1200.5');
      return (
        <Input
          id="us-weight"
          label="US Weight"
          formatNumber={{
            maxDecimals: 3,
            thousandSeparator: ',',
            decimalSeparator: '.',
          }}
          value={val}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            emitted.push(e.target.value);
            setVal(e.target.value);
          }}
        />
      );
    };

    rtlRender(<ControlledHarness />);
    const input = screen.getByLabelText('US Weight') as HTMLInputElement;
    expect(input.value).toBe('1,200.5');

    await user.clear(input);
    await user.type(input, '12500.3459');
    expect(input.value).toBe('12,500.345');
    expect(emitted[emitted.length - 1]).toBe('12500.345');
  });

  it('integrates formatNumber with react-hook-form register, reset, setValue, and handleSubmit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    const FormHarness = () => {
      const { register, handleSubmit, reset, setValue } = useForm<{
        amount: string;
      }>({
        defaultValues: { amount: '5800000.00' },
      });

      return (
        <form onSubmit={handleSubmit(onSubmit)}>
          <Input
            id="rhf-amount"
            label="RHF Amount"
            formatNumber
            registration={register('amount')}
          />
          <button type="button" onClick={() => reset({ amount: '1234567.89' })}>
            Reset Value
          </button>
          <button
            type="button"
            onClick={() => setValue('amount', '99000', { shouldDirty: true })}
          >
            Set Value
          </button>
          <button type="submit">Submit</button>
        </form>
      );
    };

    rtlRender(<FormHarness />);
    const input = screen.getByLabelText('RHF Amount') as HTMLInputElement;
    expect(input.value).toBe('5.800.000,00');

    await user.click(screen.getByRole('button', { name: 'Reset Value' }));
    expect(input.value).toBe('1.234.567,89');

    await user.click(screen.getByRole('button', { name: 'Set Value' }));
    expect(input.value).toBe('99.000');

    await user.clear(input);
    await user.type(input, '450000,25');
    expect(input.value).toBe('450.000,25');

    await user.click(screen.getByRole('button', { name: 'Submit' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        { amount: '450000.25' },
        expect.anything(),
      );
    });
  });

  it('accepts both dot and comma as decimal separator when acceptDotAsDecimal is enabled', async () => {
    const user = userEvent.setup();
    const emitted: string[] = [];

    const WeightHarness = () => {
      const [val, setVal] = React.useState<string>('');
      return (
        <Input
          id="weight-dot-decimal"
          formatNumber={{ maxDecimals: 3, acceptDotAsDecimal: true }}
          label="Actual Weight"
          value={val}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            emitted.push(e.target.value);
            setVal(e.target.value);
          }}
        />
      );
    };

    rtlRender(<WeightHarness />);
    const input = screen.getByLabelText('Actual Weight') as HTMLInputElement;

    await user.type(input, '5.5');
    expect(input.value).toBe('5,5');
    expect(emitted[emitted.length - 1]).toBe('5.5');

    await user.clear(input);
    await user.type(input, '6,25');
    expect(input.value).toBe('6,25');
    expect(emitted[emitted.length - 1]).toBe('6.25');

    await user.clear(input);
    await user.type(input, '1234.5');
    expect(input.value).toBe('1.234,5');
    expect(emitted[emitted.length - 1]).toBe('1234.5');
  });

  it('renders leading icon with pl-9 padding in both regular and formatNumber modes', async () => {
    const user = userEvent.setup();

    rtlRender(
      <>
        <Input
          id="search-orders"
          placeholder="Search orders..."
          icon={<span data-testid="search-icon" />}
        />
        <Input
          id="fee-amount"
          label="Fee"
          formatNumber
          icon={<span data-testid="fee-icon" />}
        />
      </>,
    );

    const searchInput = screen.getByPlaceholderText(
      'Search orders...',
    ) as HTMLInputElement;
    const feeInput = screen.getByLabelText('Fee') as HTMLInputElement;

    expect(screen.getByTestId('search-icon')).toBeInTheDocument();
    expect(screen.getByTestId('fee-icon')).toBeInTheDocument();
    expect(searchInput.className).toContain('pl-9');
    expect(feeInput.className).toContain('pl-9');

    await user.type(searchInput, 'EL26');
    await user.type(feeInput, '150000');

    expect(searchInput.value).toBe('EL26');
    expect(feeInput.value).toBe('150.000');
  });
});
