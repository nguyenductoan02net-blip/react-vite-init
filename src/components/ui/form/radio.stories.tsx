import * as React from 'react';
import { useForm } from 'react-hook-form';

import { Meta, StoryObj } from '@storybook/react';
import { z } from 'zod';

import { Button } from '../button';

import { Form } from './form';
import {
  Radio,
  RadioGroup,
  RadioGroupItem,
  type RadioSize,
  type RadioVariant,
} from './radio';

const shipmentOptions = [
  { value: 'DOX', label: 'Tài liệu (DOX)', description: 'Chứng từ, hồ sơ' },
  { value: 'WPX', label: 'Hàng hóa (WPX)', description: 'Hàng có giá trị' },
  { value: 'OTHER', label: 'Khác (đã khóa)', disabled: true },
];

const VARIANTS: RadioVariant[] = ['surface', 'classic', 'soft'];
const SIZES: RadioSize[] = ['1', '2', '3'];

const meta: Meta<typeof Radio> = {
  title: 'UI/Form/Radio',
  component: Radio,
};

export default meta;

type Story = StoryObj<typeof Radio>;

export const Default: Story = {
  render: () => (
    <div className="space-y-3">
      <Radio name="default" value="a" label="Lựa chọn A" defaultChecked />
      <Radio name="default" value="b" label="Lựa chọn B" />
      <Radio
        name="default"
        value="c"
        label="Lựa chọn C"
        description="Có mô tả phụ bên dưới"
      />
      <Radio name="default" value="d" label="Bị khóa" disabled />
    </div>
  ),
};

export const VariantsAndSizes: Story = {
  render: () => (
    <div className="space-y-6">
      {VARIANTS.map((variant: RadioVariant) => (
        <div key={variant} className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase">
            {variant}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {SIZES.map((size: RadioSize) => (
              <Radio
                key={size}
                name={`${variant}-${size}`}
                value="x"
                size={size}
                variant={variant}
                label={`Size ${size}`}
                defaultChecked
              />
            ))}
            <Radio
              name={`${variant}-hc`}
              value="x"
              variant={variant}
              highContrast
              label="highContrast"
              defaultChecked
            />
          </div>
        </div>
      ))}
    </div>
  ),
};

export const WithUseState: Story = {
  render: function Render() {
    const [selected, setSelected] = React.useState<string>('WPX');

    return (
      <div className="max-w-md space-y-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
        <h3 className="text-base font-semibold">Radio với useState</h3>
        <Radio
          name="shipment-state"
          value="DOX"
          label="Tài liệu (DOX)"
          checked={selected === 'DOX'}
          onValueChange={setSelected}
        />
        <Radio
          name="shipment-state"
          value="WPX"
          label="Hàng hóa (WPX)"
          checked={selected === 'WPX'}
          onValueChange={setSelected}
        />
        <div className="rounded-lg bg-muted/50 p-3 text-xs">
          Giá trị đang chọn:{' '}
          <span className="font-mono text-primary">{selected}</span>
        </div>
      </div>
    );
  },
};

export const GroupWithOptions: Story = {
  render: function Render() {
    const [value, setValue] = React.useState<string>('DOX');

    return (
      <div className="max-w-md space-y-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
        <RadioGroup
          label="Loại hàng (vertical)"
          options={shipmentOptions}
          value={value}
          onValueChange={setValue}
        />
        <RadioGroup
          label="Loại hàng (horizontal, soft, size 3)"
          orientation="horizontal"
          variant="soft"
          size="3"
          options={shipmentOptions}
          value={value}
          onValueChange={setValue}
        />
        <div className="rounded-lg bg-muted/50 p-3 text-xs">
          Giá trị đang chọn:{' '}
          <span className="font-mono text-primary">{value}</span>
        </div>
      </div>
    );
  },
};

export const GroupWithItems: Story = {
  render: () => (
    <div className="max-w-md rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
      <RadioGroup
        label="Phương thức bàn giao"
        description="Dùng RadioGroupItem tự do"
        defaultValue="PICKUP"
        variant="classic"
      >
        <RadioGroupItem
          value="PICKUP"
          label="Lấy tận nơi"
          description="Công ty đến lấy hàng"
        />
        <RadioGroupItem
          value="DROP_OFF"
          label="Gửi tại bưu cục"
          description="Khách tự mang đến"
        />
      </RadioGroup>
    </div>
  ),
};

export const WithError: Story = {
  render: () => (
    <div className="max-w-md space-y-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
      <RadioGroup
        label="Chọn hướng vận chuyển"
        error={{ type: 'required', message: 'Vui lòng chọn hướng vận chuyển' }}
        options={[
          { value: 'EXPORT', label: 'Xuất khẩu' },
          { value: 'IMPORT', label: 'Nhập khẩu' },
        ]}
      />
      <Radio
        name="err"
        value="x"
        label="Radio đơn có lỗi"
        error={{ type: 'required', message: 'Bắt buộc' }}
      />
    </div>
  ),
};

const formSchema = z.object({
  direction: z.string().min(1, 'Vui lòng chọn hướng vận chuyển'),
  handover: z.string().min(1, 'Vui lòng chọn phương thức bàn giao'),
  shipment: z.string().min(1, 'Vui lòng chọn loại hàng'),
});

export const WithReactHookFormRegister: Story = {
  render: () => (
    <div className="max-w-md rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
      <Form
        schema={formSchema}
        onSubmit={(values: z.infer<typeof formSchema>) =>
          alert(JSON.stringify(values, null, 2))
        }
      >
        {({ register, formState }) => (
          <>
            <RadioGroup
              label="Hướng (RadioGroup + register)"
              orientation="horizontal"
              error={formState.errors.direction}
              registration={register('direction')}
              options={[
                { value: 'EXPORT', label: 'Xuất khẩu' },
                { value: 'IMPORT', label: 'Nhập khẩu' },
              ]}
            />
            <div className="space-y-2">
              <p className="text-sm font-semibold">
                Bàn giao (Radio + register)
              </p>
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
            </div>
            <RadioGroup
              label="Loại hàng (register)"
              error={formState.errors.shipment}
              registration={register('shipment')}
              options={shipmentOptions}
            />
            <Button type="submit" className="w-full">
              Submit
            </Button>
          </>
        )}
      </Form>
    </div>
  ),
};

export const WithReactHookFormControl: Story = {
  render: function Render() {
    const { control, handleSubmit, setValue, watch } = useForm<{
      shipment: string;
      plan: string;
    }>({ defaultValues: { shipment: 'DOX', plan: 'standard' } });

    const values = watch();

    return (
      <form
        onSubmit={handleSubmit((data) => alert(JSON.stringify(data, null, 2)))}
        className="max-w-md space-y-5 rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
      >
        <div className="space-y-2">
          <p className="text-sm font-semibold">Radio + control</p>
          <Radio
            control={control}
            name="shipment"
            value="DOX"
            label="Tài liệu (DOX)"
          />
          <Radio
            control={control}
            name="shipment"
            value="WPX"
            label="Hàng hóa (WPX)"
          />
        </div>

        <RadioGroup
          control={control}
          name="plan"
          label="Gói dịch vụ (RadioGroup + control)"
          orientation="horizontal"
          variant="soft"
          options={[
            { value: 'standard', label: 'Tiêu chuẩn' },
            { value: 'express', label: 'Hỏa tốc' },
          ]}
        />

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setValue('shipment', 'WPX');
              setValue('plan', 'express');
            }}
          >
            setValue WPX / express
          </Button>
          <Button type="submit">Lưu</Button>
        </div>

        <pre className="rounded-lg bg-muted/50 p-3 font-mono text-xs text-primary">
          {JSON.stringify(values, null, 2)}
        </pre>
      </form>
    );
  },
};
