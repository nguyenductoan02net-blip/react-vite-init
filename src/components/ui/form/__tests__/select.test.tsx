import * as React from 'react';
import { useForm } from 'react-hook-form';

import { describe, expect, it, vi } from 'vitest';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { type Option, Select } from '../select';

const SAMPLE_OPTIONS: Option[] = [
  { label: 'Chưa chọn', value: '' },
  { label: 'Xuất khẩu (EXPORT)', value: 'EXPORT' },
  { label: 'Nhập khẩu (IMPORT)', value: 'IMPORT' },
  { label: 'Không khả dụng', value: 'DISABLED', disabled: true },
];

describe('Select UI Component (Radix UI)', () => {
  it('renders placeholder, opens styled options popup, and triggers onChange with selected value', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    rtlRender(
      <Select
        id="direction-select"
        label="Chiều vận chuyển"
        placeholder="Chọn chiều..."
        options={[
          { label: 'Xuất khẩu (EXPORT)', value: 'EXPORT' },
          { label: 'Nhập khẩu (IMPORT)', value: 'IMPORT' },
        ]}
        onChange={handleChange}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: /Chiều vận chuyển/i });
    expect(trigger).toHaveTextContent('Chọn chiều...');

    await user.click(trigger);

    const listbox = await screen.findByRole('listbox');
    expect(listbox).toBeInTheDocument();

    const importOption = await screen.findByRole('option', {
      name: /Nhập khẩu \(IMPORT\)/i,
    });
    await user.click(importOption);

    expect(trigger).toHaveTextContent('Nhập khẩu (IMPORT)');
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(handleChange.mock.calls[0][0].target.value).toBe('IMPORT');
  });

  it('supports empty string option values safely without throwing', async () => {
    const user = userEvent.setup();

    rtlRender(
      <Select
        id="empty-opt-select"
        label="Tùy chọn"
        options={SAMPLE_OPTIONS}
        defaultValue=""
      />,
    );

    const trigger = screen.getByRole('combobox', { name: /Tùy chọn/i });
    expect(trigger).toHaveTextContent('Chưa chọn');

    await user.click(trigger);
    await user.click(
      await screen.findByRole('option', { name: /Xuất khẩu \(EXPORT\)/i }),
    );
    expect(trigger).toHaveTextContent('Xuất khẩu (EXPORT)');
  });

  it('integrates with react-hook-form register(), reset(), and works inside Dialog', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    const TestFormDialog = () => {
      const { register, handleSubmit, reset } = useForm<{
        direction: string;
      }>({
        defaultValues: { direction: 'EXPORT' },
      });

      return (
        <Dialog open={true}>
          <DialogContent>
            <DialogTitle>Test Dialog Select</DialogTitle>
            <form
              onSubmit={handleSubmit((data: { direction: string }) =>
                onSubmit(data),
              )}
            >
              <Select
                id="rhf-direction"
                label="Luồng hàng"
                selectSize="sm"
                options={SAMPLE_OPTIONS}
                registration={register('direction')}
              />
              <button
                type="button"
                onClick={() => reset({ direction: 'IMPORT' })}
              >
                Reset
              </button>
              <button type="submit">Submit</button>
            </form>
          </DialogContent>
        </Dialog>
      );
    };

    rtlRender(<TestFormDialog />);

    const trigger = screen.getByRole('combobox', { name: /Luồng hàng/i });
    expect(trigger).toHaveTextContent('Xuất khẩu (EXPORT)');

    // Test RHF reset() syncs displayed trigger label
    await user.click(screen.getByRole('button', { name: /Reset/i }));
    await waitFor(() => {
      expect(trigger).toHaveTextContent('Nhập khẩu (IMPORT)');
    });

    // Test selecting an item inside an open Dialog updates RHF form value
    await user.click(trigger);
    await user.click(
      await screen.findByRole('option', { name: /Xuất khẩu \(EXPORT\)/i }),
    );

    await user.click(screen.getByRole('button', { name: /Submit/i }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({ direction: 'EXPORT' });
    });
  });

  it('renders scrollable viewport without hover scroll-arrow buttons for long option lists', async () => {
    const user = userEvent.setup();
    const longOptions: Option[] = Array.from(
      { length: 12 },
      (_unused: unknown, index: number) => ({
        label: `Mục lựa chọn ${index + 1}`,
        value: `OPT_${index + 1}`,
      }),
    );

    rtlRender(
      <Select
        id="long-options-select"
        label="Phạm vi sửa"
        placeholder="Chọn phạm vi..."
        options={longOptions}
      />,
    );

    const trigger = screen.getByRole('combobox', { name: /Phạm vi sửa/i });
    await user.click(trigger);

    const listbox = await screen.findByRole('listbox');
    expect(listbox).toBeInTheDocument();

    // No Radix ScrollUpButton / ScrollDownButton wrappers should exist inside listbox
    const scrollArrows = listbox.querySelectorAll('[aria-hidden="true"]');
    expect(scrollArrows).toHaveLength(0);

    const renderedOptions = screen.getAllByRole('option');
    expect(renderedOptions).toHaveLength(12);

    await user.click(renderedOptions[11]);
    expect(trigger).toHaveTextContent('Mục lựa chọn 12');
  });
});
