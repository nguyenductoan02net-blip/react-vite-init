import * as React from 'react';
import { UseFormRegisterReturn } from 'react-hook-form';

import { Check, ChevronDown } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';

import { cn } from '@/utils/cn';

import { FieldWrapper, FieldWrapperPassThroughProps } from './field-wrapper';

export type Option = {
  label: React.ReactNode;
  value: string | number | string[];
  disabled?: boolean;
};

export type SelectSize = 'sm' | 'md' | 'lg';

export type SelectFieldProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  'size'
> &
  FieldWrapperPassThroughProps & {
    options: Option[];
    className?: string;
    icon?: React.ReactNode;
    selectSize?: SelectSize;
    placeholder?: string;
    registration?: Partial<UseFormRegisterReturn>;
  };

// Radix Select forbids empty string `""` as an Item value, so map `""` cleanly.
const EMPTY_OPTION_VALUE = '__SELECT_EMPTY_OPTION__';

const normalizeOptionValue = (
  val: string | number | string[] | readonly string[] | undefined,
): string => {
  if (val === undefined || val === null) return '';
  if (Array.isArray(val)) return val.join(',');
  return String(val);
};

const toRadixValue = (val: string): string =>
  val === '' ? EMPTY_OPTION_VALUE : val;

const fromRadixValue = (val: string): string =>
  val === EMPTY_OPTION_VALUE ? '' : val;

const assignRef = <T,>(ref: React.Ref<T> | undefined, value: T | null) => {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
    return;
  }
  (ref as React.MutableRefObject<T | null>).current = value;
};

export const Select = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  (props, forwardedRef) => {
    const {
      label,
      options,
      error,
      className,
      icon,
      selectSize = 'md',
      placeholder,
      defaultValue,
      value,
      onChange,
      onBlur,
      disabled,
      registration,
      id,
      name,
      required,
    } = props;

    const selectId = id ?? registration?.name ?? name;
    const isControlled = value !== undefined;
    const initialValue = normalizeOptionValue(value ?? defaultValue);
    const [internalValue, setInternalValue] =
      React.useState<string>(initialValue);

    const hiddenSelectRef = React.useRef<HTMLSelectElement | null>(null);
    const patchedElRef = React.useRef<HTMLSelectElement | null>(null);

    const currentValue = isControlled
      ? normalizeOptionValue(value)
      : internalValue;

    const hasEmptyOption = options.some(
      (opt: Option) => normalizeOptionValue(opt.value) === '',
    );

    const radixValue =
      currentValue === '' && !hasEmptyOption ? '' : toRadixValue(currentValue);

    const attachHiddenSelect = React.useCallback(
      (el: HTMLSelectElement | null) => {
        hiddenSelectRef.current = el;

        if (el && patchedElRef.current !== el) {
          patchedElRef.current = el;
          const nativeDescriptor = Object.getOwnPropertyDescriptor(
            HTMLSelectElement.prototype,
            'value',
          );
          let trackedValue = el.value;

          Object.defineProperty(el, 'value', {
            configurable: true,
            enumerable: true,
            get() {
              const nativeVal = nativeDescriptor?.get?.call(this) ?? '';
              return nativeVal || trackedValue;
            },
            set(next: string) {
              const normalized = next == null ? '' : String(next);
              trackedValue = normalized;
              nativeDescriptor?.set?.call(this, normalized);
              setInternalValue((prev: string) =>
                prev === normalized ? prev : normalized,
              );
            },
          });
        }

        assignRef(registration?.ref, el);
        assignRef(forwardedRef, el);
      },
      [registration?.ref, forwardedRef],
    );

    const handleValueChange = (nextRadixVal: string) => {
      const nextVal = fromRadixValue(nextRadixVal);

      if (!isControlled) {
        setInternalValue(nextVal);
      }

      const selectEl = hiddenSelectRef.current;
      if (selectEl) {
        const nativeSetter = Object.getOwnPropertyDescriptor(
          HTMLSelectElement.prototype,
          'value',
        )?.set;
        nativeSetter?.call(selectEl, nextVal);

        const syntheticEvent = {
          target: selectEl,
          currentTarget: selectEl,
          type: 'change',
        } as unknown as React.ChangeEvent<HTMLSelectElement>;

        registration?.onChange?.(syntheticEvent);
        onChange?.(syntheticEvent);
      }
    };

    const handleOpenChange = (open: boolean) => {
      if (!open && hiddenSelectRef.current) {
        const syntheticBlur = {
          target: hiddenSelectRef.current,
          currentTarget: hiddenSelectRef.current,
          type: 'blur',
        } as unknown as React.FocusEvent<HTMLSelectElement>;
        registration?.onBlur?.(syntheticBlur);
        onBlur?.(syntheticBlur);
      }
    };

    const sizeClasses: Record<SelectSize, string> = {
      sm: 'h-9 text-xs px-3 rounded-lg',
      md: 'h-11 text-sm px-3.5 rounded-xl',
      lg: 'h-12 text-base px-4 rounded-xl',
    };

    const iconSizeClasses: Record<SelectSize, string> = {
      sm: 'size-3.5',
      md: 'size-4',
      lg: 'size-4.5',
    };

    const leftIconPadding: Record<SelectSize, string> = {
      sm: 'pl-8.5',
      md: 'pl-10',
      lg: 'pl-11',
    };

    return (
      <FieldWrapper
        id={selectId}
        label={label}
        error={error}
        required={required}
      >
        <div className="relative w-full">
          {/* Hidden native select preserves react-hook-form register(), reset(), and form submission */}
          <select
            ref={attachHiddenSelect}
            name={registration?.name ?? name}
            value={currentValue}
            onChange={() => {}}
            disabled={disabled}
            aria-required={required}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none sr-only"
          >
            {!hasEmptyOption && <option value="" />}
            {currentValue &&
              !options.some(
                (opt: Option) =>
                  normalizeOptionValue(opt.value) === currentValue,
              ) && <option value={currentValue}>{currentValue}</option>}
            {options.map((opt: Option) => {
              const strVal = normalizeOptionValue(opt.value);
              return (
                <option key={strVal} value={strVal} disabled={opt.disabled}>
                  {typeof opt.label === 'string' ? opt.label : strVal}
                </option>
              );
            })}
          </select>

          <SelectPrimitive.Root
            value={radixValue}
            onValueChange={handleValueChange}
            onOpenChange={handleOpenChange}
            disabled={disabled}
          >
            <SelectPrimitive.Trigger
              id={selectId}
              type="button"
              className={cn(
                'group flex w-full cursor-pointer items-center justify-between gap-2 border font-normal transition-[border-color,box-shadow,background-color] duration-200',
                sizeClasses[selectSize],
                icon && leftIconPadding[selectSize],
                'border-input/90 bg-card text-left text-foreground shadow-2xs hover:border-ring/60 hover:bg-muted/15',
                'focus-visible:border-primary focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-primary/15 focus-visible:outline-hidden',
                'data-[state=open]:border-primary data-[state=open]:ring-4 data-[state=open]:ring-primary/15',
                'data-placeholder:text-muted-foreground',
                'disabled:cursor-not-allowed disabled:bg-muted/60 disabled:text-muted-foreground disabled:opacity-60 hover:disabled:border-input/90',
                Boolean(error) &&
                  'border-destructive text-destructive focus-visible:border-destructive focus-visible:ring-destructive/15',
                className,
              )}
            >
              {icon && (
                <span
                  className={cn(
                    'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground/70 transition-colors duration-200 group-focus-within:text-primary group-data-[state=open]:text-primary',
                    selectSize === 'sm' && 'left-2.5 size-3.5',
                    selectSize === 'md' && 'left-3.5 size-4',
                    selectSize === 'lg' && 'left-4 size-4.5',
                    disabled && 'opacity-50',
                  )}
                >
                  {icon}
                </span>
              )}

              <span className="min-w-0 flex-1 truncate">
                <SelectPrimitive.Value placeholder={placeholder} />
              </span>

              <SelectPrimitive.Icon asChild>
                <ChevronDown
                  className={cn(
                    'shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:text-foreground group-data-[state=open]:rotate-180 group-data-[state=open]:text-primary',
                    iconSizeClasses[selectSize],
                    disabled && 'opacity-40',
                  )}
                />
              </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>

            <SelectPrimitive.Portal>
              <SelectPrimitive.Content
                position="popper"
                sideOffset={6}
                className={cn(
                  'pointer-events-auto z-70 max-h-[min(16rem,var(--radix-select-content-available-height))] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-border/80 bg-popover text-popover-foreground shadow-[0_16px_40px_-12px_hsl(var(--foreground)/0.22)] ring-1 ring-black/5',
                  'animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1',
                )}
              >
                <SelectPrimitive.Viewport
                  className="scrollbar-thin min-h-0 space-y-0.5 p-1.5 [&::-webkit-scrollbar]:block!"
                  style={{ scrollbarWidth: 'thin' }}
                >
                  {options.map((opt: Option) => {
                    const strVal = normalizeOptionValue(opt.value);
                    const itemVal = toRadixValue(strVal);

                    return (
                      <SelectPrimitive.Item
                        key={itemVal}
                        value={itemVal}
                        disabled={opt.disabled}
                        className={cn(
                          'relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg font-medium text-popover-foreground outline-hidden transition-colors select-none',
                          selectSize === 'sm'
                            ? 'px-2.5 py-1.5 text-xs'
                            : 'px-3 py-2 text-sm',
                          'data-[highlighted]:bg-primary/10 data-[highlighted]:text-primary',
                          'data-[state=checked]:bg-primary/10 data-[state=checked]:font-semibold data-[state=checked]:text-primary',
                          'data-[disabled]:pointer-events-none data-[disabled]:opacity-45',
                        )}
                      >
                        <SelectPrimitive.ItemText className="min-w-0 flex-1 truncate">
                          {opt.label}
                        </SelectPrimitive.ItemText>
                        <SelectPrimitive.ItemIndicator className="ml-2 flex shrink-0 items-center text-primary">
                          <Check className="size-3.5" />
                        </SelectPrimitive.ItemIndicator>
                      </SelectPrimitive.Item>
                    );
                  })}
                </SelectPrimitive.Viewport>
              </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
          </SelectPrimitive.Root>
        </div>
      </FieldWrapper>
    );
  },
);

Select.displayName = 'Select';
