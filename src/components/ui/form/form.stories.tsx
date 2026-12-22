import * as React from 'react';

import { Meta, StoryObj } from '@storybook/react';
import { MapPin, Search } from 'lucide-react';
import { z } from 'zod';

import { Button } from '../button';

import { Form } from './form';
import { Autocomplete } from './form.autocomplete';
import { FormDrawer } from './form-drawer';
import { Input } from './input';
import { Password } from './password';
import { Select } from './select';
import { Textarea } from './textarea';

const mockCities = [
  { id: 'hn', label: 'Hà Nội', region: 'Miền Bắc' },
  { id: 'hcm', label: 'TP. Hồ Chí Minh', region: 'Miền Nam' },
  { id: 'dn', label: 'Đà Nẵng', region: 'Miền Trung' },
  { id: 'hp', label: 'Hải Phòng', region: 'Miền Bắc' },
  { id: 'ct', label: 'Cần Thơ', region: 'Miền Tây' },
  { id: 'hue', label: 'Thừa Thiên Huế', region: 'Miền Trung' },
];

const MyForm = ({ hideSubmit = false }: { hideSubmit?: boolean }) => {
  return (
    <Form
      onSubmit={async (values: {
        title: string;
        description: string;
        password: string;
        type: string;
        city: string;
      }) => {
        alert(JSON.stringify(values, null, 2));
      }}
      schema={z.object({
        title: z.string().min(1, 'Required'),
        description: z.string().min(1, 'Required'),
        password: z.string().min(1, 'Required'),
        type: z.string().min(1, 'Required'),
        city: z.string().min(1, 'Vui lòng chọn thành phố'),
      })}
      id="my-form"
    >
      {({ register, formState, control }) => (
        <>
          <Input
            label="Title"
            error={formState.errors['title']}
            registration={register('title')}
          />
          <Password
            label="Password"
            error={formState.errors['password']}
            registration={register('password')}
          />
          <Textarea
            label="Description"
            error={formState.errors['description']}
            registration={register('description')}
          />
          <Select
            label="Type"
            error={formState.errors['type']}
            registration={register('type')}
            options={['A', 'B', 'C'].map((type: string) => ({
              label: type,
              value: type,
            }))}
          />
          <Autocomplete
            control={control}
            name="city"
            label="Thành phố (Autocomplete - RHF Controller)"
            placeholder="Tìm kiếm thành phố (hỗ trợ tiếng Việt không dấu)..."
            options={mockCities}
            error={formState.errors['city']}
            icon={<MapPin className="size-4" />}
            searchVN={true}
            clearable={true}
          />

          {!hideSubmit && (
            <div>
              <Button type="submit" className="w-full">
                Submit
              </Button>
            </div>
          )}
        </>
      )}
    </Form>
  );
};

const meta: Meta = {
  component: MyForm,
};

export default meta;

type Story = StoryObj<typeof MyForm>;

export const Default: Story = {
  render: () => <MyForm />,
};

export const AsFormDrawer: Story = {
  render: () => (
    <FormDrawer
      triggerButton={<Button>Open Form</Button>}
      isDone={true}
      title="My Form"
      submitButton={
        <Button form="my-form" type="submit">
          Submit
        </Button>
      }
    >
      <MyForm hideSubmit />
    </FormDrawer>
  ),
};

export const RequiredFields: Story = {
  render: () => (
    <div className="max-w-md space-y-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
      <Input label="Tiêu đề" required registration={{ name: 'req-title' }} />
      <Password label="Mật khẩu" required registration={{ name: 'req-pw' }} />
      <Textarea label="Mô tả" required registration={{ name: 'req-desc' }} />
      <Select
        label="Loại"
        required
        options={['A', 'B'].map((v: string) => ({ label: v, value: v }))}
      />
      <Autocomplete
        label="Thành phố"
        required
        options={mockCities}
        placeholder="Chọn thành phố..."
      />
    </div>
  ),
};

export const AutocompleteStandalone: Story = {
  render: function Render() {
    const [selected, setSelected] = React.useState<string | null>('hn');
    const [searchVN, setSearchVN] = React.useState<boolean>(true);

    return (
      <div className="max-w-md space-y-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
        <h3 className="text-base font-semibold text-foreground">
          Autocomplete với React useState độc lập
        </h3>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            id="search-vn-toggle"
            type="checkbox"
            checked={searchVN}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSearchVN(e.target.checked)
            }
            className="size-4 rounded"
          />
          <label htmlFor="search-vn-toggle" className="cursor-pointer">
            Bật tìm kiếm tiếng Việt không dấu (searchVN = {String(searchVN)})
          </label>
        </div>

        <Autocomplete
          label="Chọn Tỉnh / Thành phố"
          placeholder="Gõ để tìm kiếm..."
          options={mockCities}
          value={selected}
          onChange={(val: string | null) => setSelected(val)}
          searchVN={searchVN}
          clearable={true}
          icon={<Search className="size-4" />}
        />

        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <strong>Giá trị đang chọn (ID):</strong>{' '}
          <span className="font-mono text-primary">
            {selected ?? 'Chưa chọn'}
          </span>
        </div>
      </div>
    );
  },
};

export const AutocompleteObjectOutput: Story = {
  render: function Render() {
    const [selectedObject, setSelectedObject] = React.useState<
      (typeof mockCities)[0] | null
    >(null);

    return (
      <div className="max-w-md space-y-4 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
        <h3 className="text-base font-semibold text-foreground">
          Autocomplete trả về toàn bộ Object (outputType=&quot;object&quot;)
        </h3>

        <Autocomplete
          label="Chọn địa phương"
          placeholder="Chọn địa phương..."
          options={mockCities}
          outputType="object"
          value={selectedObject}
          onChange={(val: (typeof mockCities)[0] | null) =>
            setSelectedObject(val)
          }
          searchVN={true}
          clearable={true}
          renderOption={(opt: (typeof mockCities)[0]) => (
            <div className="flex flex-col">
              <span className="font-medium">{opt.label}</span>
              <span className="text-xs text-muted-foreground">
                {opt.region}
              </span>
            </div>
          )}
        />

        <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
          <strong>Object đã chọn:</strong>
          <pre className="mt-1 font-mono text-primary">
            {selectedObject ? JSON.stringify(selectedObject, null, 2) : 'null'}
          </pre>
        </div>
      </div>
    );
  },
};

export const AutocompleteSizes: Story = {
  render: () => (
    <div className="max-w-md space-y-6 rounded-2xl border border-border/70 bg-card p-6 shadow-sm">
      <h3 className="text-base font-semibold text-foreground">
        Các kích cỡ Autocomplete (sm / md / lg)
      </h3>

      <Autocomplete
        selectSize="sm"
        label="Size Small (sm - h-9)"
        placeholder="Chọn thành phố (sm)..."
        options={mockCities}
        defaultValue="hn"
      />

      <Autocomplete
        selectSize="md"
        label="Size Medium (md - h-11, mặc định)"
        placeholder="Chọn thành phố (md)..."
        options={mockCities}
        defaultValue="hcm"
      />

      <Autocomplete
        selectSize="lg"
        label="Size Large (lg - h-12)"
        placeholder="Chọn thành phố (lg)..."
        options={mockCities}
        defaultValue="dn"
        isLoading={true}
      />
    </div>
  ),
};
