import * as React from 'react';

import {
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getMonth,
  getYear,
  isSameDay,
  isSameMonth,
  isToday,
  setMonth as setDateMonth,
  setYear as setDateYear,
  startOfMonth,
  startOfWeek,
  subMonths,
  subYears,
} from 'date-fns';
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { Popover } from 'radix-ui';

import { cn } from '@/utils/cn';
import {
  FieldWrapper,
  type FieldWrapperPassThroughProps,
} from '@/components/ui/form/field-wrapper';

export type DatePickerView = 'day' | 'month' | 'year';
export type DatePickerMode = 'date' | 'month-year' | 'year';

export const parseDateString = (dateStr?: string | null): Date | undefined => {
  if (!dateStr) return undefined;
  try {
    const raw = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const parts = raw.split('-');
    if (parts.length === 3) {
      const year = Number(parts[0]);
      const month = Number(parts[1]) - 1;
      const day = Number(parts[2]);
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
        return new Date(year, month, day);
      }
    }
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? undefined : d;
  } catch {
    return undefined;
  }
};

export interface DatePickerProps extends FieldWrapperPassThroughProps {
  date?: Date;
  value?: Date | string | null;
  onDateChange?: (date: Date | undefined) => void;
  pickerMode?: DatePickerMode;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
  disabled?: boolean;
  className?: string;
  modal?: boolean;
}

const MONTH_NAMES = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

const WEEKDAY_NAMES = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export const DatePicker: React.FC<DatePickerProps> = ({
  id,
  label,
  error,
  required,
  date,
  value,
  onDateChange,
  pickerMode = 'date',
  placeholder,
  minYear = 1920,
  maxYear = 2100,
  disabled = false,
  className,
  modal = true,
}) => {
  const isControlled = date !== undefined || value !== undefined;
  const controlledDate = React.useMemo(() => {
    if (date !== undefined) return date;
    if (value instanceof Date) return value;
    return parseDateString(value);
  }, [date, value]);

  const [internalSelected, setInternalSelected] = React.useState<
    Date | undefined
  >(controlledDate);
  const selected = isControlled ? controlledDate : internalSelected;

  const [isOpen, setIsOpen] = React.useState(false);
  const defaultView: DatePickerView =
    pickerMode === 'year'
      ? 'year'
      : pickerMode === 'month-year'
        ? 'month'
        : 'day';
  const [viewState, setViewState] = React.useState<{
    mode: DatePickerMode;
    view: DatePickerView;
  }>({ mode: pickerMode, view: defaultView });
  const view = viewState.mode === pickerMode ? viewState.view : defaultView;
  const setView = React.useCallback(
    (nextView: DatePickerView) => {
      setViewState({ mode: pickerMode, view: nextView });
    },
    [pickerMode],
  );
  const [viewDate, setViewDate] = React.useState<Date>(
    controlledDate || new Date(),
  );

  const selectedYearRef = React.useRef<HTMLButtonElement>(null);

  // Khi đóng popover thì reset về view phù hợp với mode
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setView(defaultView);
    } else if (selected) {
      setViewDate(selected);
    }
  };

  // Tự động cuộn đến năm đã chọn khi mở view năm
  React.useEffect(() => {
    if (view === 'year' && selectedYearRef.current) {
      selectedYearRef.current.scrollIntoView({
        block: 'center',
        behavior: 'smooth',
      });
    }
  }, [view]);

  // Điều hướng trước / sau theo từng chế độ view
  const handlePrev = () => {
    if (view === 'day') {
      setViewDate((prev) => subMonths(prev, 1));
    } else if (view === 'month') {
      setViewDate((prev) => subYears(prev, 1));
    } else if (view === 'year') {
      setViewDate((prev) => subYears(prev, 10));
    }
  };

  const handleNext = () => {
    if (view === 'day') {
      setViewDate((prev) => addMonths(prev, 1));
    } else if (view === 'month') {
      setViewDate((prev) => addYears(prev, 1));
    } else if (view === 'year') {
      setViewDate((prev) => addYears(prev, 10));
    }
  };

  const setSelected = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setInternalSelected(nextDate);
    }
  };

  // Chọn Năm
  const handleSelectYear = (year: number) => {
    const updated = setDateYear(viewDate, year);
    if (pickerMode === 'year') {
      setSelected(updated);
      setViewDate(updated);
      onDateChange?.(updated);
      setIsOpen(false);
      return;
    }

    setViewDate(updated);
    setView('month');
  };

  // Chọn Tháng
  const handleSelectMonth = (monthIndex: number) => {
    const updated = setDateMonth(viewDate, monthIndex);
    if (pickerMode === 'month-year') {
      setSelected(updated);
      setViewDate(updated);
      onDateChange?.(updated);
      setIsOpen(false);
      return;
    }

    setViewDate(updated);
    setView('day');
  };

  // Chọn Ngày -> cập nhật giá trị & đóng popover
  const handleSelectDay = (day: Date) => {
    setSelected(day);
    setViewDate(day);
    onDateChange?.(day);
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = new Date();
    setSelected(today);
    setViewDate(today);
    onDateChange?.(today);
    setIsOpen(false);
  };

  const handleClear = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelected(undefined);
    onDateChange?.(undefined);
  };

  // Danh sách các năm từ minYear đến maxYear
  const years = React.useMemo(() => {
    const list: number[] = [];
    for (let y = minYear; y <= maxYear; y++) {
      list.push(y);
    }
    return list;
  }, [minYear, maxYear]);

  // Ma trận ngày trong tháng (bắt đầu từ Thứ Hai)
  const calendarDays = React.useMemo(() => {
    const monthStart = startOfMonth(viewDate);
    const monthEnd = endOfMonth(monthStart);
    const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [viewDate]);

  const currentYear = getYear(viewDate);
  const currentMonth = getMonth(viewDate);

  // Hiển thị text theo từng mode
  const displayText = React.useMemo(() => {
    if (!selected) {
      if (placeholder) return placeholder;
      if (pickerMode === 'year') return 'Chọn năm...';
      if (pickerMode === 'month-year') return 'Chọn tháng/năm...';
      return 'Chọn ngày...';
    }
    if (pickerMode === 'year') return format(selected, 'yyyy');
    if (pickerMode === 'month-year') return format(selected, 'MM/yyyy');
    return format(selected, 'dd/MM/yyyy');
  }, [selected, placeholder, pickerMode]);

  const pickerContent = (
    <Popover.Root open={isOpen} onOpenChange={handleOpenChange} modal={modal}>
      <Popover.Trigger asChild disabled={disabled}>
        <button
          id={id}
          type="button"
          className={cn(
            'group flex h-10 w-full items-center justify-between rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground shadow-2xs transition-colors hover:border-ring/60 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
            Boolean(error) &&
              'border-destructive focus-visible:border-destructive',
            !selected && 'text-muted-foreground',
            className,
          )}
        >
          <span className="truncate">{displayText}</span>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            {selected && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleClear();
                }}
                className="rounded-md p-0.5 hover:cursor-pointer hover:bg-muted hover:text-foreground"
                aria-label="Xóa ngày đã chọn"
              >
                <X className="size-3.5" />
              </span>
            )}
            <CalendarIcon className="size-4 group-hover:text-foreground" />
          </div>
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          style={{ pointerEvents: 'auto' }}
          className="pointer-events-auto z-60 w-77.5 rounded-2xl border border-border/80 bg-popover p-3 text-popover-foreground shadow-xl animate-in fade-in-0 zoom-in-95 focus:outline-hidden"
        >
          {/* Header */}
          <div className="mb-3 flex items-center justify-between px-1">
            <div className="flex items-center gap-1 text-sm font-semibold text-foreground">
              {/* Nút chọn Tháng (chỉ khi mode là 'date') */}
              {pickerMode === 'date' && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setView(view === 'month' ? 'day' : 'month')}
                  className={cn(
                    'flex items-center gap-1 rounded-lg px-2 py-1 text-foreground transition-colors hover:bg-muted hover:text-primary',
                    view === 'month' && 'bg-primary/10 text-primary',
                  )}
                  aria-label="Chọn tháng"
                >
                  <span>{MONTH_NAMES[currentMonth]}</span>
                  <ChevronDown
                    className={cn(
                      'size-3.5 transition-transform duration-200',
                      view === 'month' && 'rotate-180',
                    )}
                  />
                </button>
              )}

              {/* Label tiêu đề tháng nếu là mode month-year */}
              {pickerMode === 'month-year' && view === 'month' && (
                <span className="px-2 py-1 text-muted-foreground">
                  Chọn tháng
                </span>
              )}

              {/* Nút chọn Năm */}
              {pickerMode !== 'year' ? (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() =>
                    setView(
                      view === 'year'
                        ? pickerMode === 'month-year'
                          ? 'month'
                          : 'day'
                        : 'year',
                    )
                  }
                  className={cn(
                    'flex items-center gap-1 rounded-lg px-2 py-1 text-foreground transition-colors hover:bg-muted hover:text-primary',
                    view === 'year' && 'bg-primary/10 text-primary',
                  )}
                  aria-label="Chọn năm"
                >
                  <span>{currentYear}</span>
                  <ChevronDown
                    className={cn(
                      'size-3.5 transition-transform duration-200',
                      view === 'year' && 'rotate-180',
                    )}
                  />
                </button>
              ) : (
                <span className="px-2 py-1 text-foreground">
                  Năm {currentYear}
                </span>
              )}
            </div>

            {/* Nút lùi / tiến */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={handlePrev}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Trước"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={handleNext}
                className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Sau"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          {/* VIEW 1: CHỌN NĂM (MUI Year Picker Grid) */}
          {view === 'year' && (
            <div className="scrollbar-thin max-h-65 overflow-y-auto p-1">
              <div className="grid grid-cols-4 gap-2">
                {years.map((yearItem) => {
                  const isCurrentSelected =
                    selected && getYear(selected) === yearItem;
                  const isThisYear = getYear(new Date()) === yearItem;
                  const isFocused = currentYear === yearItem;

                  return (
                    <button
                      key={yearItem}
                      ref={
                        isCurrentSelected || isFocused ? selectedYearRef : null
                      }
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => handleSelectYear(yearItem)}
                      className={cn(
                        'flex h-9 items-center justify-center rounded-xl text-xs font-medium transition-all hover:bg-muted',
                        isCurrentSelected
                          ? 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90'
                          : isThisYear
                            ? 'border border-primary text-primary'
                            : 'text-foreground',
                      )}
                    >
                      {yearItem}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 2: CHỌN THÁNG (MUI Month Picker Grid) */}
          {view === 'month' && (
            <div className="grid grid-cols-3 gap-2 px-1 py-2">
              {MONTH_NAMES.map((name, index) => {
                const isCurrentSelected =
                  selected &&
                  getMonth(selected) === index &&
                  getYear(selected) === currentYear;
                const isThisMonth =
                  getMonth(new Date()) === index &&
                  getYear(new Date()) === currentYear;

                return (
                  <button
                    key={name}
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => handleSelectMonth(index)}
                    className={cn(
                      'flex h-12 items-center justify-center rounded-xl text-xs font-medium transition-all hover:bg-muted',
                      isCurrentSelected
                        ? 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90'
                        : isThisMonth
                          ? 'border border-primary text-primary'
                          : 'text-foreground',
                    )}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          )}

          {/* VIEW 3: CHỌN NGÀY (MUI Day View) */}
          {view === 'day' && (
            <div>
              {/* Tiêu đề các thứ trong tuần */}
              <div className="mb-1 grid grid-cols-7 text-center">
                {WEEKDAY_NAMES.map((w) => (
                  <div
                    key={w}
                    className="text-xs font-semibold text-muted-foreground"
                  >
                    {w}
                  </div>
                ))}
              </div>

              {/* Ma trận các ngày */}
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((dayItem) => {
                  const isSelected = selected && isSameDay(dayItem, selected);
                  const isCurrent = isSameMonth(dayItem, viewDate);
                  const isCurrentToday = isToday(dayItem);

                  return (
                    <button
                      key={dayItem.toISOString()}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => handleSelectDay(dayItem)}
                      className={cn(
                        'flex size-9 items-center justify-center rounded-xl text-xs transition-all hover:bg-muted',
                        !isCurrent && 'text-muted-foreground/35',
                        isCurrent && !isSelected && 'text-foreground',
                        isCurrentToday &&
                          !isSelected &&
                          'border border-primary font-semibold text-primary',
                        isSelected &&
                          'bg-primary font-semibold text-primary-foreground shadow-xs hover:bg-primary/90',
                      )}
                    >
                      {format(dayItem, 'd')}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer: Nút Hôm nay & Đóng/Xóa */}
          <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2 text-xs">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={handleToday}
              className="font-medium text-primary hover:underline"
            >
              Hôm nay
            </button>
            {selected && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => handleClear()}
                className="text-muted-foreground hover:text-foreground hover:underline"
              >
                Xóa chọn
              </button>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );

  if (label || error) {
    return (
      <FieldWrapper id={id} label={label} error={error} required={required}>
        {pickerContent}
      </FieldWrapper>
    );
  }

  return pickerContent;
};
