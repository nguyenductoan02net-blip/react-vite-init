import * as React from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';

import { beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { Checkbox } from '../checkbox';
import { Form } from '../form';

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

describe('Checkbox Component', () => {
  it('works with React useState via checked and onCheckedChange', async () => {
    const user = userEvent.setup();

    const StateHarness = () => {
      const [checked, setChecked] = React.useState<boolean>(false);
      return (
        <div>
          <Checkbox
            label="Ghi nhớ đăng nhập"
            description="Giữ phiên trong 30 ngày"
            checked={checked}
            onCheckedChange={setChecked}
          />
          <span data-testid="state-value">{String(checked)}</span>
        </div>
      );
    };

    rtlRender(<StateHarness />);

    const checkbox = screen.getByRole('checkbox', {
      name: 'Ghi nhớ đăng nhập',
    });
    expect(checkbox).not.toBeChecked();
    expect(screen.getByTestId('state-value')).toHaveTextContent('false');

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByTestId('state-value')).toHaveTextContent('true');

    // Clicking the associated label toggles the checkbox too (W3C htmlFor)
    await user.click(screen.getByText('Ghi nhớ đăng nhập'));
    expect(checkbox).not.toBeChecked();
    expect(screen.getByTestId('state-value')).toHaveTextContent('false');
  });

  it('works with React useState via native onChange event', async () => {
    const user = userEvent.setup();

    const EventHarness = () => {
      const [accepted, setAccepted] = React.useState<boolean>(false);
      return (
        <Checkbox
          label="Nhận thông báo"
          checked={accepted}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setAccepted(e.target.checked)
          }
        />
      );
    };

    rtlRender(<EventHarness />);

    const checkbox = screen.getByRole('checkbox', { name: 'Nhận thông báo' });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it('supports indeterminate state and disabled state', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    rtlRender(
      <div>
        <Checkbox label="Chọn tất cả" checked="indeterminate" />
        <Checkbox
          label="Bị khóa"
          disabled
          checked={false}
          onCheckedChange={handleChange}
        />
      </div>,
    );

    expect(
      screen.getByRole('checkbox', { name: 'Chọn tất cả' }),
    ).not.toBeChecked();

    const disabledBox = screen.getByRole('checkbox', { name: 'Bị khóa' });
    expect(disabledBox).toBeDisabled();
    await user.click(disabledBox);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('integrates with react-hook-form register() and Zod validation', async () => {
    const user = userEvent.setup();
    const schema = z.object({
      acceptTerms: z
        .boolean()
        .refine((val: boolean) => val === true, 'Must accept terms'),
    });
    const handleSubmit = vi.fn() as SubmitHandler<z.infer<typeof schema>>;

    rtlRender(
      <Form
        onSubmit={handleSubmit}
        schema={schema}
        options={{ defaultValues: { acceptTerms: false } }}
      >
        {({ register, formState }) => (
          <>
            <Checkbox
              label="Đồng ý điều khoản"
              error={formState.errors.acceptTerms}
              registration={register('acceptTerms')}
            />
            <Button type="submit">Gửi</Button>
          </>
        )}
      </Form>,
    );

    await user.click(screen.getByRole('button', { name: 'Gửi' }));
    expect(
      await screen.findByRole('alert', { name: 'Must accept terms' }),
    ).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();

    await user.click(
      screen.getByRole('checkbox', { name: 'Đồng ý điều khoản' }),
    );
    await user.click(screen.getByRole('button', { name: 'Gửi' }));

    await waitFor(() =>
      expect(handleSubmit).toHaveBeenCalledWith(
        { acceptTerms: true },
        expect.anything(),
      ),
    );
  });

  it('integrates with react-hook-form control + name and reactive setValue', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    const ControlHarness = () => {
      const {
        control,
        handleSubmit: submit,
        setValue,
      } = useForm<{
        isDefault: boolean;
      }>({
        defaultValues: { isDefault: false },
      });

      return (
        <form onSubmit={submit((data) => handleSubmit(data))}>
          <Checkbox
            control={control}
            name="isDefault"
            label="Chi nhánh mặc định"
          />
          <button type="button" onClick={() => setValue('isDefault', true)}>
            Set True
          </button>
          <button type="submit">Lưu</button>
        </form>
      );
    };

    rtlRender(<ControlHarness />);

    const checkbox = screen.getByRole('checkbox', {
      name: 'Chi nhánh mặc định',
    });
    expect(checkbox).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Set True' }));
    expect(checkbox).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Lưu' }));
    await waitFor(() =>
      expect(handleSubmit).toHaveBeenCalledWith({ isDefault: true }),
    );
  });
});
