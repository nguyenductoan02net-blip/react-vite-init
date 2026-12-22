import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { Autocomplete, normalizeVietnamese } from '../form.autocomplete';

const mockCities = [
  { id: 'hn', label: 'Hà Nội' },
  { id: 'hcm', label: 'Hồ Chí Minh' },
  { id: 'dn', label: 'Đà Nẵng' },
  { id: 'hp', label: 'Hải Phòng' },
];

describe('normalizeVietnamese', () => {
  test('strips Vietnamese diacritics and converts đ to d', () => {
    expect(normalizeVietnamese('Hà Nội')).toBe('ha noi');
    expect(normalizeVietnamese('Đà Nẵng')).toBe('da nang');
    expect(normalizeVietnamese('TP Hồ Chí Minh')).toBe('tp ho chi minh');
  });
});

describe('Autocomplete standalone with useState', () => {
  test('renders with placeholder and opens dropdown on focus/click', async () => {
    const Component = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          placeholder="Chọn thành phố..."
          options={mockCities}
          value={val}
          onChange={setVal}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Chọn thành phố...');

    await userEvent.click(input);

    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Hà Nội')).toBeInTheDocument();
    expect(screen.getByText('Hồ Chí Minh')).toBeInTheDocument();
    expect(screen.getByText('Đà Nẵng')).toBeInTheDocument();
  });

  test('filters options with smart Vietnamese search (searchVN = true)', async () => {
    const Component = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          value={val}
          onChange={setVal}
          searchVN={true}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    // Type non-accented string "da nang" to find "Đà Nẵng"
    await userEvent.type(input, 'da nang');

    expect(screen.getByText('Đà Nẵng')).toBeInTheDocument();
    expect(screen.queryByText('Hà Nội')).not.toBeInTheDocument();
    expect(screen.queryByText('Hồ Chí Minh')).not.toBeInTheDocument();
  });

  test('filters options strictly when searchVN = false', async () => {
    const Component = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          value={val}
          onChange={setVal}
          searchVN={false}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    // Type non-accented string "ha noi" -> won't match "Hà Nội" when searchVN=false
    await userEvent.type(input, 'ha noi');

    expect(screen.getByText('Không tìm thấy kết quả')).toBeInTheDocument();
  });

  test('selects item and outputs scalar value (id) by default', async () => {
    let selectedValue: string | null = null;
    const Component = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          value={val}
          onChange={(newVal) => {
            selectedValue = newVal;
            setVal(newVal);
          }}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    await userEvent.click(input);

    const optionHN = screen.getByText('Hà Nội');
    await userEvent.click(optionHN);

    expect(selectedValue).toBe('hn');
    expect(input).toHaveValue('Hà Nội');
  });

  test('selects item and outputs entire object when outputType="object"', async () => {
    let selectedObject: (typeof mockCities)[0] | null = null;
    const Component = () => {
      const [val, setVal] = useState<(typeof mockCities)[0] | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          outputType="object"
          value={val}
          onChange={(newVal) => {
            selectedObject = newVal;
            setVal(newVal);
          }}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    await userEvent.click(input);

    const optionDN = screen.getByText('Đà Nẵng');
    await userEvent.click(optionDN);

    expect(selectedObject).toEqual({ id: 'dn', label: 'Đà Nẵng' });
    expect(input).toHaveValue('Đà Nẵng');
  });

  test('clears value when clear button is clicked', async () => {
    const Component = () => {
      const [val, setVal] = useState<string | null>('hn');
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          value={val}
          onChange={setVal}
          clearable={true}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    expect(input).toHaveValue('Hà Nội');

    const clearBtn = screen.getByLabelText('Xóa giá trị đã chọn');
    await userEvent.click(clearBtn);

    expect(input).toHaveValue('');
  });

  test('navigates options via keyboard ArrowDown, ArrowUp and selects on Enter', async () => {
    let selectedValue: string | null = null;
    const Component = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          value={val}
          onChange={(newVal) => {
            selectedValue = newVal;
            setVal(newVal);
          }}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    await userEvent.click(input);

    // ArrowDown moves highlight to index 0 (Hà Nội), then to index 1 (Hồ Chí Minh)
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowDown}');
    // Enter to select highlighted
    await userEvent.keyboard('{Enter}');

    expect(selectedValue).toBe('hcm');
    expect(input).toHaveValue('Hồ Chí Minh');
  });

  test('closes dropdown on Escape key', async () => {
    const Component = () => {
      const [val, setVal] = useState<string | null>(null);
      return (
        <Autocomplete
          label="Thành phố"
          options={mockCities}
          value={val}
          onChange={setVal}
        />
      );
    };

    rtlRender(<Component />);

    const input = screen.getByLabelText('Thành phố');
    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    // Clicking input while focused re-opens and clicking again keeps it open
    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    // Chevron button toggles closed cleanly
    await userEvent.click(
      screen.getByRole('button', { name: 'Mở danh sách lựa chọn' }),
    );
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('Autocomplete with React Hook Form Controller', () => {
  test('submits form value integrated with RHF control', async () => {
    const handleSubmit = vi.fn();

    const FormComponent = () => {
      const form = useForm<{ city_id: string }>({
        defaultValues: { city_id: '' },
      });

      return (
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <Autocomplete
            control={form.control}
            name="city_id"
            label="Thành phố trực thuộc"
            options={mockCities}
          />
          <button type="submit">Xác nhận</button>
        </form>
      );
    };

    rtlRender(<FormComponent />);

    const input = screen.getByLabelText('Thành phố trực thuộc');
    await userEvent.click(input);

    const optionHCM = screen.getByText('Hồ Chí Minh');
    await userEvent.click(optionHCM);

    expect(input).toHaveValue('Hồ Chí Minh');

    await userEvent.click(screen.getByRole('button', { name: 'Xác nhận' }));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        { city_id: 'hcm' },
        expect.anything(),
      );
    });
  });
});
