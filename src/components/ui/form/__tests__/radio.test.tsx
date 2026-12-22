import * as React from 'react';
import { type SubmitHandler, useForm } from 'react-hook-form';

import { beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { Form } from '../form';
import { Radio, RadioGroup, RadioGroupItem } from '../radio';

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

describe('Radio & RadioGroup Components', () => {
  it('works with React useState via checked, onCheckedChange, onValueChange and Label click', async () => {
    const user = userEvent.setup();

    const StateHarness = () => {
      const [selected, setSelected] = React.useState<string>('surface');
      return (
        <div>
          <Radio
            name="style"
            value="surface"
            label="Surface"
            description="Viền nổi nhẹ"
            checked={selected === 'surface'}
            onCheckedChange={(checked: boolean) => {
              if (checked) setSelected('surface');
            }}
          />
          <Radio
            name="style"
            value="soft"
            label="Soft"
            checked={selected === 'soft'}
            onValueChange={setSelected}
          />
          <span data-testid="selected-value">{selected}</span>
        </div>
      );
    };

    rtlRender(<StateHarness />);

    const surfaceRadio = screen.getByRole('radio', { name: 'Surface' });
    const softRadio = screen.getByRole('radio', { name: 'Soft' });

    expect(surfaceRadio).toBeChecked();
    expect(softRadio).not.toBeChecked();
    expect(screen.getByTestId('selected-value')).toHaveTextContent('surface');

    // Click via associated Label (htmlFor)
    await user.click(screen.getByText('Soft'));
    expect(softRadio).toBeChecked();
    expect(surfaceRadio).not.toBeChecked();
    expect(screen.getByTestId('selected-value')).toHaveTextContent('soft');

    await user.click(surfaceRadio);
    expect(surfaceRadio).toBeChecked();
    expect(screen.getByTestId('selected-value')).toHaveTextContent('surface');
  });

  it('works with native onChange and uncontrolled name grouping (defaultChecked)', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    rtlRender(
      <div>
        <Radio
          name="direction"
          value="EXPORT"
          label="Xuất khẩu"
          defaultChecked
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange(e.target.value)
          }
        />
        <Radio
          name="direction"
          value="IMPORT"
          label="Nhập khẩu"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange(e.target.value)
          }
        />
      </div>,
    );

    const exportRadio = screen.getByRole('radio', { name: 'Xuất khẩu' });
    const importRadio = screen.getByRole('radio', { name: 'Nhập khẩu' });

    expect(exportRadio).toBeChecked();
    expect(importRadio).not.toBeChecked();

    await user.click(importRadio);
    expect(exportRadio).not.toBeChecked();
    expect(importRadio).toBeChecked();
    expect(handleChange).toHaveBeenCalledWith('IMPORT');
  });

  it('supports Radix Themes size, variant, highContrast and disabled state', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    rtlRender(
      <div>
        <Radio
          name="variants"
          value="v1"
          label="Size 1 Classic"
          size="1"
          variant="classic"
          defaultChecked
        />
        <Radio
          name="variants"
          value="v2"
          label="Size 2 Soft HighContrast"
          size="2"
          variant="soft"
          highContrast
        />
        <Radio
          name="variants"
          value="v3"
          label="Size 3 Disabled"
          size="lg"
          variant="surface"
          disabled
          onCheckedChange={handleChange}
        />
      </div>,
    );

    const disabledRadio = screen.getByRole('radio', {
      name: 'Size 3 Disabled',
    });
    expect(disabledRadio).toBeDisabled();
    await user.click(disabledRadio);
    expect(handleChange).not.toHaveBeenCalled();

    const r1 = screen.getByRole('radio', { name: 'Size 1 Classic' });
    const r2 = screen.getByRole('radio', { name: 'Size 2 Soft HighContrast' });
    const r3 = screen.getByRole('radio', { name: 'Size 3 Disabled' });

    expect(r1.parentElement).toHaveClass('size-4');
    expect(r1.nextElementSibling).toHaveClass('bg-background');
    expect(r2.parentElement).toHaveClass('size-[18px]');
    expect(r2.nextElementSibling).toHaveClass('bg-primary/15');
    expect(r3.parentElement).toHaveClass('size-5');
  });

  it('integrates standalone Radio with react-hook-form register() and Zod validation', async () => {
    const user = userEvent.setup();
    const schema = z.object({
      handover: z.string().min(1, 'Please choose handover method'),
    });
    const handleSubmit = vi.fn() as SubmitHandler<z.infer<typeof schema>>;

    rtlRender(
      <Form
        onSubmit={handleSubmit}
        schema={schema}
        options={{ defaultValues: { handover: '' } }}
      >
        {({ register, formState }) => (
          <>
            <Radio
              value="PICKUP"
              label="Lấy tận nơi"
              registration={register('handover')}
            />
            <Radio
              value="DROP_OFF"
              label="Gửi tại bưu cục"
              error={formState.errors.handover}
              registration={register('handover')}
            />
            <Button type="submit">Xác nhận</Button>
          </>
        )}
      </Form>,
    );

    await user.click(screen.getByRole('button', { name: 'Xác nhận' }));
    expect(
      await screen.findByRole('alert', {
        name: 'Please choose handover method',
      }),
    ).toBeInTheDocument();
    expect(handleSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('radio', { name: 'Gửi tại bưu cục' }));
    await user.click(screen.getByRole('button', { name: 'Xác nhận' }));

    await waitFor(() =>
      expect(handleSubmit).toHaveBeenCalledWith(
        { handover: 'DROP_OFF' },
        expect.anything(),
      ),
    );
  });

  it('integrates Radio and RadioGroup with react-hook-form control + name and reactive setValue', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    const ControlHarness = () => {
      const {
        control,
        handleSubmit: submit,
        setValue,
      } = useForm<{
        shipmentType: string;
        plan: string;
      }>({
        defaultValues: {
          shipmentType: 'DOX',
          plan: 'standard',
        },
      });

      return (
        <form onSubmit={submit((data) => handleSubmit(data))}>
          <div>
            <Radio
              control={control}
              name="shipmentType"
              value="DOX"
              label="Tài liệu (DOX)"
            />
            <Radio
              control={control}
              name="shipmentType"
              value="WPX"
              label="Hàng hóa (WPX)"
            />
          </div>

          <RadioGroup
            control={control}
            name="plan"
            label="Gói dịch vụ"
            orientation="horizontal"
            variant="soft"
            size="3"
            options={[
              { value: 'standard', label: 'Tiêu chuẩn' },
              { value: 'express', label: 'Hỏa tốc' },
              { value: 'vip', label: 'VIP', disabled: true },
            ]}
          />

          <button
            type="button"
            onClick={() => {
              setValue('shipmentType', 'WPX');
              setValue('plan', 'express');
            }}
          >
            Set Reactive
          </button>
          <button type="submit">Lưu</button>
        </form>
      );
    };

    rtlRender(<ControlHarness />);

    expect(screen.getByRole('radio', { name: 'Tài liệu (DOX)' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Tiêu chuẩn' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'VIP' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Set Reactive' }));
    expect(screen.getByRole('radio', { name: 'Hàng hóa (WPX)' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Hỏa tốc' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Lưu' }));
    await waitFor(() =>
      expect(handleSubmit).toHaveBeenCalledWith({
        shipmentType: 'WPX',
        plan: 'express',
      }),
    );
  });

  it('supports RadioGroup with custom RadioGroupItem children and registration()', async () => {
    const user = userEvent.setup();
    const schema = z.object({
      tier: z.string().min(1, 'Tier is required'),
    });
    const handleSubmit = vi.fn() as SubmitHandler<z.infer<typeof schema>>;

    rtlRender(
      <Form
        onSubmit={handleSubmit}
        schema={schema}
        options={{ defaultValues: { tier: '' } }}
      >
        {({ register, formState }) => (
          <>
            <RadioGroup
              label="Hạng dịch vụ"
              error={formState.errors.tier}
              registration={register('tier')}
            >
              <RadioGroupItem value="1" label="Default" />
              <RadioGroupItem value="2" label="Comfortable" />
              <RadioGroupItem value="3" label="Compact" />
            </RadioGroup>
            <Button type="submit">Submit Group</Button>
          </>
        )}
      </Form>,
    );

    await user.click(screen.getByRole('button', { name: 'Submit Group' }));
    expect(
      await screen.findByRole('alert', { name: 'Tier is required' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Comfortable' }));
    await user.click(screen.getByRole('button', { name: 'Submit Group' }));

    await waitFor(() =>
      expect(handleSubmit).toHaveBeenCalledWith(
        { tier: '2' },
        expect.anything(),
      ),
    );
  });
});
