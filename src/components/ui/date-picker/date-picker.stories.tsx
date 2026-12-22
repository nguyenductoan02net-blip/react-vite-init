import type { Meta, StoryObj } from '@storybook/react';
import * as React from 'react';

import { DatePicker } from './date-picker';

const meta: Meta<typeof DatePicker> = {
  title: 'Components/UI/DatePicker',
  component: DatePicker,
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {
  args: {
    placeholder: 'Chọn ngày...',
  },
};

export const WithPreselectedDate: Story = {
  args: {
    date: new Date(),
    placeholder: 'Chọn ngày...',
  },
};

export const ControlledInteractive = () => {
  const [date, setDate] = React.useState<Date | undefined>(new Date());

  return (
    <div className="flex flex-col items-center gap-3">
      <DatePicker
        date={date}
        onDateChange={setDate}
        placeholder="Chọn ngày kiểm tra..."
      />
      <p className="text-sm text-muted-foreground">
        Ngày đang chọn:{' '}
        <span className="font-medium text-foreground">
          {date ? date.toLocaleDateString('vi-VN') : 'Chưa chọn'}
        </span>
      </p>
    </div>
  );
};

export const CustomYearRange: Story = {
  args: {
    placeholder: 'Chọn năm từ 2020 đến 2035',
    minYear: 2020,
    maxYear: 2035,
  },
};

export const Disabled: Story = {
  args: {
    date: new Date(2026, 9, 15),
    disabled: true,
  },
};

export const YearOnlyFilter = () => {
  const [yearDate, setYearDate] = React.useState<Date | undefined>(new Date());

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-center">
        <h4 className="text-sm font-semibold text-foreground">
          Lọc báo cáo theo Năm
        </h4>
        <p className="text-xs text-muted-foreground">
          Chỉ chọn năm (click chọn năm là đóng luôn)
        </p>
      </div>
      <DatePicker
        pickerMode="year"
        date={yearDate}
        onDateChange={setYearDate}
        placeholder="Chọn năm báo cáo..."
      />
      <p className="text-sm text-muted-foreground">
        Năm đã chọn:{' '}
        <span className="font-semibold text-foreground">
          {yearDate ? yearDate.getFullYear() : 'Chưa chọn'}
        </span>
      </p>
    </div>
  );
};

export const MonthYearFilter = () => {
  const [monthDate, setMonthDate] = React.useState<Date | undefined>(
    new Date(),
  );

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="text-center">
        <h4 className="text-sm font-semibold text-foreground">
          Lọc theo Kỳ Tháng & Năm
        </h4>
        <p className="text-xs text-muted-foreground">
          Chọn Tháng & Năm (chọn tháng là chốt luôn)
        </p>
      </div>
      <DatePicker
        pickerMode="month-year"
        date={monthDate}
        onDateChange={setMonthDate}
        placeholder="Chọn kỳ nghiệm thu..."
      />
      <p className="text-sm text-muted-foreground">
        Kỳ đã chọn:{' '}
        <span className="font-semibold text-foreground">
          {monthDate
            ? `Tháng ${monthDate.getMonth() + 1}/${monthDate.getFullYear()}`
            : 'Chưa chọn'}
        </span>
      </p>
    </div>
  );
};

export const AllModesComparison = () => {
  const [fullDate, setFullDate] = React.useState<Date | undefined>(new Date());
  const [monthYear, setMonthYear] = React.useState<Date | undefined>(
    new Date(),
  );
  const [year, setYear] = React.useState<Date | undefined>(new Date());

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div className="space-y-2 rounded-xl border border-border/80 bg-card p-4">
        <label className="text-xs font-semibold text-muted-foreground">
          1. Chọn ngày cụ thể (date)
        </label>
        <DatePicker
          pickerMode="date"
          date={fullDate}
          onDateChange={setFullDate}
        />
      </div>

      <div className="space-y-2 rounded-xl border border-border/80 bg-card p-4">
        <label className="text-xs font-semibold text-muted-foreground">
          2. Chọn kỳ tháng-năm (month-year)
        </label>
        <DatePicker
          pickerMode="month-year"
          date={monthYear}
          onDateChange={setMonthYear}
        />
      </div>

      <div className="space-y-2 rounded-xl border border-border/80 bg-card p-4">
        <label className="text-xs font-semibold text-muted-foreground">
          3. Chọn năm (year)
        </label>
        <DatePicker pickerMode="year" date={year} onDateChange={setYear} />
      </div>
    </div>
  );
};

export const FormFieldExample = () => {
  const [date, setDate] = React.useState<Date | undefined>();

  return (
    <div className="w-[320px] space-y-2 rounded-2xl border border-border/80 bg-card p-5 shadow-xs">
      <label
        htmlFor="acceptance-date"
        className="block text-sm font-semibold text-foreground"
      >
        Ngày nghiệm thu dự án
      </label>
      <DatePicker
        date={date}
        onDateChange={setDate}
        placeholder="Chọn ngày nghiệm thu..."
        className="w-full"
      />
      <p className="text-xs text-muted-foreground">
        Vui lòng chọn ngày trước khi gửi yêu cầu phê duyệt.
      </p>
    </div>
  );
};
