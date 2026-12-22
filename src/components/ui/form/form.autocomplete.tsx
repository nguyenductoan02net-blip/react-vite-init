import * as React from 'react';
import {
  Control,
  FieldPath,
  FieldValues,
  PathValue,
  useController,
  type UseFormRegisterReturn,
} from 'react-hook-form';

import { Check, ChevronDown, Loader2, X } from 'lucide-react';
import { Popover } from 'radix-ui';

import { cn } from '@/utils/cn';

import { FieldWrapper, FieldWrapperPassThroughProps } from './field-wrapper';

export type AutocompleteDefaultOption = {
  id: string | number;
  label: string;
  disabled?: boolean;
  [key: string]: unknown;
};

export type AutocompleteSize = 'sm' | 'md' | 'lg';
export type AutocompleteOutputType = 'value' | 'object';

/**
 * Chuẩn hóa chuỗi tiếng Việt (loại bỏ dấu, chuyển ký tự đ/Đ thành d) để tìm kiếm thông minh
 */
export const normalizeVietnamese = (str: string): string => {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
};

export interface BaseAutocompleteProps<
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
> extends FieldWrapperPassThroughProps {
  /** Danh sách các options */
  options: T[];

  /** Tên trường dùng làm ID / Value duy nhất (mặc định: 'id') */
  valueKey?: keyof T;

  /** Tên trường dùng để hiển thị text cho người dùng (mặc định: 'label') */
  labelKey?: keyof T;

  /** Hàm tùy biến lấy giá trị value của option */
  getOptionValue?: (option: T) => string | number;

  /** Hàm tùy biến lấy nhãn hiển thị của option */
  getOptionLabel?: (option: T) => string;

  /** Hàm tùy biến xác định option bị disable */
  getOptionDisabled?: (option: T) => boolean;

  /** Kiểu giá trị trả về khi chọn: 'value' (trả về ID) hoặc 'object' (trả về cả object) */
  outputType?: AutocompleteOutputType;

  /** Hàm trích xuất giá trị đầu ra tuỳ biến (nếu truyền sẽ ghi đè outputType) */
  getValue?: (option: T) => TOutput;

  /** Bật/tắt tìm kiếm tiếng Việt không dấu (mặc định: true) */
  searchVN?: boolean;

  /** Hiển thị nút xoá nhanh X (mặc định: true) */
  clearable?: boolean;

  /** Trạng thái loading kèm spinner */
  isLoading?: boolean;

  /** Trạng thái vô hiệu hóa */
  disabled?: boolean;

  /** Chỉ đọc */
  readOnly?: boolean;

  /** Kích thước input: sm | md | lg (mặc định: md) */
  selectSize?: AutocompleteSize;

  /** Placeholder khi chưa chọn */
  placeholder?: string;

  /** Thông báo khi không có kết quả tìm kiếm */
  emptyMessage?: string;

  /** ClassName bổ sung cho container input */
  className?: string;

  /** Icon tiền tố nằm bên trái input */
  icon?: React.ReactNode;

  /** Hàm lọc tìm kiếm tùy biến */
  filterFn?: (option: T, query: string) => boolean;

  /** Hàm tuỳ biến render từng dòng option trong dropdown */
  renderOption?: (option: T, isSelected: boolean) => React.ReactNode;

  /** Giá trị hiện tại (Controlled mode với useState) */
  value?: TOutput | null;

  /** Giá trị mặc định ban đầu */
  defaultValue?: TOutput | null;

  /** Callback khi giá trị thay đổi */
  onChange?: (value: TOutput | null) => void;

  /** Callback luôn trả về full option object khi được chọn */
  onSelectOption?: (option: T | null) => void;

  /** Callback khi chuỗi tìm kiếm thay đổi */
  onSearchChange?: (query: string) => void;

  /** Callback khi blur */
  onBlur?: () => void;

  /** ID của input control */
  id?: string;
}

export type AutocompleteProps<
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = BaseAutocompleteProps<T, TOutput> & {
  /** React Hook Form Control (dành cho chế độ Controller) */
  control?: Control<TFieldValues>;

  /** React Hook Form Field Name (dành cho chế độ Controller) */
  name?: TName;

  /** React Hook Form Registration (tương tự như component Input / Select) */
  registration?: Partial<UseFormRegisterReturn>;
};

const setMergedRef = <TElement extends HTMLElement>(
  targetRef: React.Ref<TElement> | undefined,
  node: TElement | null,
): void => {
  if (!targetRef) return;
  if (typeof targetRef === 'function') {
    targetRef(node);
  } else {
    const mutableRef = targetRef as React.MutableRefObject<TElement | null>;
    mutableRef.current = node;
  }
};

/**
 * Core Autocomplete Component (Xử lý giao diện, bàn phím, filter và tương tác popover)
 */
const AutocompleteCore = React.forwardRef(function AutocompleteCore<
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
>(
  props: BaseAutocompleteProps<T, TOutput> & {
    registration?: Partial<UseFormRegisterReturn>;
  },
  forwardedRef: React.ForwardedRef<HTMLInputElement>,
) {
  const {
    options = [],
    valueKey = 'id' as keyof T,
    labelKey = 'label' as keyof T,
    getOptionValue: customGetOptionValue,
    getOptionLabel: customGetOptionLabel,
    getOptionDisabled: customGetOptionDisabled,
    outputType = 'value',
    getValue: customGetValue,
    searchVN = true,
    clearable = true,
    isLoading = false,
    disabled = false,
    readOnly = false,
    selectSize = 'md',
    placeholder = 'Chọn một mục...',
    emptyMessage = 'Không tìm thấy kết quả',
    className,
    icon,
    filterFn,
    renderOption,
    value: controlledValue,
    defaultValue,
    onChange,
    onSelectOption,
    onSearchChange,
    onBlur,
    id,
    label,
    required,
    error,
    registration,
  } = props;

  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const [internalValue, setInternalValue] = React.useState<TOutput | null>(
    () => (defaultValue ?? null) as TOutput | null,
  );
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [highlightedIndex, setHighlightedIndex] = React.useState<number>(-1);

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const triggerContainerRef = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const componentId = React.useId();
  const inputId = id ?? registration?.name ?? `autocomplete-${componentId}`;

  // Nhận diện giá trị hiện tại (ưu tiên controlledValue -> internalValue)
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  // Trích xuất value từ option
  const extractOptionValue = React.useCallback(
    (opt: T): string | number => {
      if (customGetOptionValue) return customGetOptionValue(opt);
      const val = opt[valueKey];
      return typeof val === 'number' || typeof val === 'string'
        ? val
        : String(val ?? '');
    },
    [customGetOptionValue, valueKey],
  );

  // Trích xuất label từ option
  const extractOptionLabel = React.useCallback(
    (opt: T): string => {
      if (customGetOptionLabel) return customGetOptionLabel(opt);
      const lbl = opt[labelKey];
      return lbl !== undefined && lbl !== null ? String(lbl) : '';
    },
    [customGetOptionLabel, labelKey],
  );

  // Trích xuất trạng thái disabled từ option
  const isOptionDisabled = React.useCallback(
    (opt: T): boolean => {
      if (customGetOptionDisabled) return customGetOptionDisabled(opt);
      return Boolean(opt.disabled);
    },
    [customGetOptionDisabled],
  );

  // Tìm option tương ứng với currentValue
  const selectedOption = React.useMemo<T | null>(() => {
    if (currentValue === null || currentValue === undefined) return null;

    if (outputType === 'object' && typeof currentValue === 'object') {
      const valObj = currentValue as T;
      const targetVal = extractOptionValue(valObj);
      const found = options.find(
        (opt: T) => extractOptionValue(opt) === targetVal,
      );
      return found ?? valObj;
    }

    const targetVal = String(currentValue);
    const found = options.find(
      (opt: T) => String(extractOptionValue(opt)) === targetVal,
    );
    return found ?? null;
  }, [currentValue, outputType, options, extractOptionValue]);

  // Đồng bộ text input với selectedOption khi đóng dropdown hoặc khi giá trị thay đổi
  React.useEffect(() => {
    if (!isOpen) {
      setSearchQuery(selectedOption ? extractOptionLabel(selectedOption) : '');
    }
  }, [selectedOption, isOpen, extractOptionLabel]);

  // Lọc danh sách options theo chuỗi tìm kiếm
  const filteredOptions = React.useMemo<T[]>(() => {
    if (!searchQuery.trim()) {
      return options;
    }

    if (filterFn) {
      return options.filter((opt: T) => filterFn(opt, searchQuery));
    }

    if (searchVN) {
      const normalizedQuery = normalizeVietnamese(searchQuery);
      return options.filter((opt: T) => {
        const normalizedLabel = normalizeVietnamese(extractOptionLabel(opt));
        return normalizedLabel.includes(normalizedQuery);
      });
    }

    const lowerQuery = searchQuery.toLowerCase().trim();
    return options.filter((opt: T) => {
      const labelStr = extractOptionLabel(opt).toLowerCase();
      return labelStr.includes(lowerQuery);
    });
  }, [options, searchQuery, filterFn, searchVN, extractOptionLabel]);

  // Cuộn item được highlight vào tầm nhìn
  React.useEffect(() => {
    if (highlightedIndex >= 0 && listRef.current) {
      const itemElement = listRef.current.children[
        highlightedIndex
      ] as HTMLElement;
      if (itemElement && typeof itemElement.scrollIntoView === 'function') {
        itemElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex]);

  // Xử lý chọn một option
  const handleSelectOption = React.useCallback(
    (option: T | null) => {
      let finalValue: TOutput | null = null;

      if (option !== null) {
        if (customGetValue) {
          finalValue = customGetValue(option);
        } else if (outputType === 'object') {
          finalValue = option as unknown as TOutput;
        } else {
          finalValue = extractOptionValue(option) as unknown as TOutput;
        }
      }

      if (!isControlled) {
        setInternalValue(finalValue);
      }

      onChange?.(finalValue);
      onSelectOption?.(option);

      if (registration?.onChange) {
        const syntheticEvent = {
          target: {
            name: registration.name,
            value: finalValue,
          },
        };
        registration.onChange(syntheticEvent);
      }

      setSearchQuery(option ? extractOptionLabel(option) : '');
      onSearchChange?.('');
      setIsOpen(false);
      setHighlightedIndex(-1);
    },
    [
      customGetValue,
      outputType,
      extractOptionValue,
      extractOptionLabel,
      isControlled,
      onChange,
      onSelectOption,
      onSearchChange,
      registration,
    ],
  );

  // Xử lý nút xóa nhanh
  const handleClear = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    e.preventDefault();
    if (disabled || readOnly) return;

    handleSelectOption(null);
    inputRef.current?.focus();
  };

  // Xử lý bàn phím trên input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (disabled || readOnly) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev: number) => {
        let nextIndex = prev + 1;
        while (
          nextIndex < filteredOptions.length &&
          isOptionDisabled(filteredOptions[nextIndex])
        ) {
          nextIndex += 1;
        }
        return nextIndex < filteredOptions.length ? nextIndex : prev;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev: number) => {
        let prevIndex = prev - 1;
        while (prevIndex >= 0 && isOptionDisabled(filteredOptions[prevIndex])) {
          prevIndex -= 1;
        }
        return prevIndex >= 0 ? prevIndex : 0;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (
        highlightedIndex >= 0 &&
        highlightedIndex < filteredOptions.length &&
        !isOptionDisabled(filteredOptions[highlightedIndex])
      ) {
        handleSelectOption(filteredOptions[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setHighlightedIndex(-1);
      setSearchQuery(selectedOption ? extractOptionLabel(selectedOption) : '');
      onSearchChange?.('');
    } else if (e.key === 'Tab') {
      setIsOpen(false);
      onSearchChange?.('');
    }
  };

  // Cấu hình kích cỡ tương tự input.tsx & select.tsx
  const sizeClasses: Record<AutocompleteSize, string> = {
    sm: 'h-9 text-xs px-3 rounded-lg',
    md: 'h-11 text-sm px-3.5 rounded-xl',
    lg: 'h-12 text-base px-4 rounded-xl',
  };

  const leftIconPadding: Record<AutocompleteSize, string> = {
    sm: 'pl-8.5',
    md: 'pl-10',
    lg: 'pl-11',
  };

  const iconSizeClasses: Record<AutocompleteSize, string> = {
    sm: 'size-3.5',
    md: 'size-4',
    lg: 'size-4.5',
  };

  const isSelected = (opt: T): boolean => {
    if (!selectedOption) return false;
    return extractOptionValue(opt) === extractOptionValue(selectedOption);
  };

  const canShowClear =
    clearable && !disabled && !readOnly && selectedOption !== null;

  return (
    <FieldWrapper id={inputId} label={label} error={error} required={required}>
      <Popover.Root
        open={isOpen}
        onOpenChange={(open: boolean) => {
          if (disabled || readOnly) return;
          setIsOpen(open);
          if (!open) {
            setSearchQuery(
              selectedOption ? extractOptionLabel(selectedOption) : '',
            );
            onSearchChange?.('');
            setHighlightedIndex(-1);
          }
        }}
      >
        <Popover.Anchor asChild>
          <div ref={triggerContainerRef} className="group relative w-full">
            {/* Prefix Icon */}
            {icon && (
              <div
                className={cn(
                  'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground/70 transition-colors duration-200 group-focus-within:text-primary',
                  selectSize === 'sm' && 'left-2.5',
                  selectSize === 'md' && 'left-3.5',
                  selectSize === 'lg' && 'left-4',
                  disabled && 'opacity-50',
                )}
              >
                {icon}
              </div>
            )}

            {/* Input Trigger */}
            <input
              ref={(node: HTMLInputElement | null) => {
                inputRef.current = node;
                setMergedRef(forwardedRef, node);
                if (registration?.ref) {
                  setMergedRef(registration.ref, node);
                }
              }}
              id={inputId}
              name={registration?.name}
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-autocomplete="list"
              aria-controls={`${inputId}-listbox`}
              aria-invalid={Boolean(error)}
              disabled={disabled}
              readOnly={readOnly}
              placeholder={placeholder}
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const nextQuery = e.target.value;
                setSearchQuery(nextQuery);
                onSearchChange?.(nextQuery);
                if (!isOpen) setIsOpen(true);
                setHighlightedIndex(0);
              }}
              onClick={() => {
                if (!disabled && !readOnly && !isOpen) {
                  setIsOpen(true);
                }
              }}
              onFocus={() => {
                if (!disabled && !readOnly && !isOpen) {
                  setIsOpen(true);
                }
              }}
              onBlur={() => {
                onBlur?.();
                registration?.onBlur?.({
                  target: { name: registration.name },
                });
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                'peer block w-full border bg-card text-foreground shadow-2xs transition-[border-color,box-shadow,background-color] duration-200',
                'border-input/90 placeholder:text-muted-foreground/70 hover:border-ring/60 hover:bg-muted/15',
                'focus-visible:border-primary focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-hidden',
                'disabled:cursor-not-allowed disabled:bg-muted/60 disabled:text-muted-foreground disabled:opacity-60 hover:disabled:border-input/90',
                'aria-invalid:border-destructive aria-invalid:text-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/15',
                sizeClasses[selectSize],
                icon && leftIconPadding[selectSize],
                // Right padding cho các icon nút clear, loading, chevron
                canShowClear ? 'pr-16' : 'pr-10',
                className,
              )}
            />

            {/* Right Action Icons (Clear, Loading, Chevron) */}
            <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1 text-muted-foreground/70">
              {isLoading && (
                <Loader2
                  className={cn(
                    'animate-spin text-primary',
                    iconSizeClasses[selectSize],
                  )}
                  aria-label="Đang tải dữ liệu"
                />
              )}

              {canShowClear && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={handleClear}
                  className="rounded-md p-1 transition-colors hover:bg-muted hover:text-foreground focus:outline-hidden"
                  aria-label="Xóa giá trị đã chọn"
                >
                  <X className={iconSizeClasses[selectSize]} />
                </button>
              )}

              <button
                type="button"
                tabIndex={-1}
                disabled={disabled || readOnly}
                onMouseDown={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.preventDefault();
                }}
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.stopPropagation();
                  e.preventDefault();
                  if (disabled || readOnly) return;
                  const nextOpen = !isOpen;
                  setIsOpen(nextOpen);
                  if (nextOpen) {
                    inputRef.current?.focus();
                  }
                }}
                className={cn(
                  'rounded-md p-1 transition-colors hover:bg-muted hover:text-foreground focus:outline-hidden',
                  disabled && 'cursor-not-allowed opacity-40',
                )}
                aria-label="Mở danh sách lựa chọn"
              >
                <ChevronDown
                  className={cn(
                    iconSizeClasses[selectSize],
                    'transition-transform duration-200',
                    isOpen && 'rotate-180',
                  )}
                />
              </button>
            </div>
          </div>
        </Popover.Anchor>

        <Popover.Portal>
          <Popover.Content
            id={`${inputId}-listbox`}
            role="listbox"
            align="start"
            sideOffset={6}
            onOpenAutoFocus={(e: Event) => e.preventDefault()}
            onInteractOutside={(e: Event) => {
              const target = e.target as Node | null;
              if (target && triggerContainerRef.current?.contains(target)) {
                e.preventDefault();
              }
            }}
            className="pointer-events-auto z-60 max-h-60 w-[var(--radix-popover-trigger-width)] min-w-44 overflow-y-auto rounded-xl border border-border/80 bg-popover p-1 text-popover-foreground shadow-[0_16px_40px_-16px_hsl(var(--foreground)/0.25)] animate-in fade-in-0 zoom-in-95 focus:outline-hidden"
          >
            <div ref={listRef} className="flex flex-col gap-0.5">
              {filteredOptions.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted-foreground select-none">
                  {emptyMessage}
                </div>
              ) : (
                filteredOptions.map((opt: T, index: number) => {
                  const optVal = extractOptionValue(opt);
                  const optLabel = extractOptionLabel(opt);
                  const optDisabled = isOptionDisabled(opt);
                  const selected = isSelected(opt);
                  const isHighlighted = highlightedIndex === index;

                  return (
                    <div
                      key={String(optVal)}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={optDisabled}
                      data-highlighted={isHighlighted}
                      onMouseDown={(e: React.MouseEvent<HTMLDivElement>) =>
                        e.preventDefault()
                      }
                      onClick={() => {
                        if (optDisabled) return;
                        handleSelectOption(opt);
                      }}
                      onMouseEnter={() => {
                        if (!optDisabled) {
                          setHighlightedIndex(index);
                        }
                      }}
                      className={cn(
                        'relative flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm outline-hidden transition-colors select-none',
                        'hover:bg-accent hover:text-accent-foreground',
                        isHighlighted && 'bg-accent text-accent-foreground',
                        selected && 'font-medium text-primary',
                        optDisabled &&
                          'pointer-events-none cursor-not-allowed opacity-50',
                      )}
                    >
                      <div className="flex-1 truncate">
                        {renderOption ? renderOption(opt, selected) : optLabel}
                      </div>

                      {selected && (
                        <Check className="ml-2 size-4 shrink-0 text-primary" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </FieldWrapper>
  );
}) as <
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
>(
  props: BaseAutocompleteProps<T, TOutput> & {
    registration?: Partial<UseFormRegisterReturn>;
    ref?: React.Ref<HTMLInputElement>;
  },
) => React.ReactElement;

/**
 * Wrapper hỗ trợ React Hook Form Controller khi nhận vào `control` và `name`
 */
const AutocompleteWithController = <
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: AutocompleteProps<T, TOutput, TFieldValues, TName> & {
    forwardedRef?: React.Ref<HTMLInputElement>;
  },
) => {
  const { control, name, defaultValue, forwardedRef, ...restProps } = props;

  const {
    field: { value, onChange, onBlur, ref },
    fieldState: { error },
  } = useController({
    name: name!,
    control: control!,
    defaultValue: defaultValue as unknown as PathValue<TFieldValues, TName>,
  });

  return (
    <AutocompleteCore<T, TOutput>
      {...restProps}
      ref={(node: HTMLInputElement | null) => {
        setMergedRef(ref, node);
        if (forwardedRef) {
          setMergedRef(forwardedRef, node);
        }
      }}
      value={value as TOutput}
      onChange={(nextVal: TOutput | null) => {
        onChange(nextVal);
      }}
      onBlur={onBlur}
      error={props.error ?? error}
    />
  );
};

/**
 * Autocomplete Component chính:
 * - Tự động nhận diện nếu có `control` & `name` để hoạt động với React Hook Form Controller
 * - Nhận `value` & `onChange` để hoạt động với React `useState` độc lập
 * - Hỗ trợ `registration` tương thích với pattern của `Input` và `Select`
 */
export const Autocomplete = React.forwardRef(function Autocomplete<
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: AutocompleteProps<T, TOutput, TFieldValues, TName>,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  if (props.control && props.name) {
    return (
      <AutocompleteWithController<T, TOutput, TFieldValues, TName>
        {...props}
        forwardedRef={ref}
      />
    );
  }

  return <AutocompleteCore<T, TOutput> {...props} ref={ref} />;
}) as <
  T extends Record<string, unknown> = AutocompleteDefaultOption,
  TOutput = unknown,
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: AutocompleteProps<T, TOutput, TFieldValues, TName> & {
    ref?: React.Ref<HTMLInputElement>;
  },
) => React.ReactElement;
