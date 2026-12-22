import * as React from 'react';
import {
  type Control,
  type FieldPath,
  type FieldValues,
  useController,
  type UseFormRegisterReturn,
} from 'react-hook-form';

import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';

import { cn } from '@/utils/cn';

import { Error as FormError } from './error';
import { type FieldWrapperPassThroughProps } from './field-wrapper';
import { Label } from './label';

export type RadioSize = '1' | '2' | '3' | 'sm' | 'md' | 'lg';
export type RadioVariant = 'surface' | 'classic' | 'soft';

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

const SIZE_CLASSES: Record<
  RadioSize,
  { circle: string; dot: string; label: string }
> = {
  '1': {
    circle: 'size-4',
    dot: 'size-1.5',
    label: 'text-xs',
  },
  sm: {
    circle: 'size-4',
    dot: 'size-1.5',
    label: 'text-xs',
  },
  '2': {
    circle: 'size-[18px]',
    dot: 'size-2',
    label: 'text-sm',
  },
  md: {
    circle: 'size-[18px]',
    dot: 'size-2',
    label: 'text-sm',
  },
  '3': {
    circle: 'size-5',
    dot: 'size-2.5',
    label: 'text-base',
  },
  lg: {
    circle: 'size-5',
    dot: 'size-2.5',
    label: 'text-base',
  },
};

function getRadioControlClasses(
  variant: RadioVariant,
  highContrast: boolean,
  mode: 'peer' | 'data',
): string {
  const checkedPrefix =
    mode === 'peer' ? 'peer-checked:' : 'data-[state=checked]:';

  if (variant === 'soft') {
    const base = 'border-transparent bg-primary/15 hover:bg-primary/20';
    const checked = highContrast
      ? `${checkedPrefix}bg-foreground/15`
      : `${checkedPrefix}bg-primary/20`;
    return cn(base, checked);
  }

  const base =
    variant === 'classic'
      ? 'border-input bg-background shadow-2xs hover:border-ring/60'
      : 'border-input bg-card shadow-xs hover:border-ring/60';

  const checked = highContrast
    ? `${checkedPrefix}border-foreground ${checkedPrefix}bg-foreground`
    : `${checkedPrefix}border-primary ${checkedPrefix}bg-primary`;

  return cn(base, checked);
}

function getRadioDotColor(
  variant: RadioVariant,
  highContrast: boolean,
): string {
  if (variant === 'soft') {
    return highContrast ? 'bg-foreground' : 'bg-primary';
  }
  return highContrast ? 'bg-background' : 'bg-primary-foreground';
}

function extractErrorMessage(
  error?: FieldWrapperPassThroughProps['error'],
): string | undefined {
  return error && 'message' in error && typeof error.message === 'string'
    ? error.message
    : undefined;
}

export type RadioBaseProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'size' | 'type'
> & {
  id?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: FieldWrapperPassThroughProps['error'];
  size?: RadioSize;
  variant?: RadioVariant;
  highContrast?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onValueChange?: (value: string) => void;
  registration?: Partial<UseFormRegisterReturn>;
  className?: string;
  containerClassName?: string;
};

export type RadioProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RadioBaseProps & {
  control?: Control<TFieldValues>;
  name?: TName;
};

const RadioBase = React.forwardRef<HTMLInputElement, RadioBaseProps>(
  (
    {
      id,
      name,
      value,
      label,
      description,
      error,
      size = 'md',
      variant = 'surface',
      highContrast = false,
      checked,
      defaultChecked,
      onCheckedChange,
      onValueChange,
      onChange,
      onBlur,
      registration,
      disabled,
      required,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const radioId =
      id ?? `${registration?.name ?? name ?? 'radio'}-${generatedId}`;

    const regRef = registration?.ref;
    const mergedRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
        if (typeof regRef === 'function') {
          regRef(node);
        }
      },
      [ref, regRef],
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      registration?.onChange?.(e);
      onChange?.(e);
      onCheckedChange?.(e.target.checked);
      if (e.target.checked) {
        onValueChange?.(e.target.value);
      }
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      registration?.onBlur?.(e);
      onBlur?.(e);
    };

    const sizeStyles = SIZE_CLASSES[size];
    const dotColor = getRadioDotColor(variant, highContrast);
    const errorMessage = extractErrorMessage(error);
    const hasError = Boolean(error);

    return (
      <div className={cn('space-y-1', containerClassName)}>
        <div
          className={cn(
            'flex gap-2.5',
            description ? 'items-start' : 'items-center',
          )}
        >
          <div
            className={cn(
              'relative inline-flex shrink-0 items-center justify-center',
              sizeStyles.circle,
              description && 'mt-0.5',
            )}
          >
            <input
              {...registration}
              {...props}
              ref={mergedRef}
              id={radioId}
              type="radio"
              name={registration?.name ?? name}
              value={value}
              checked={checked}
              defaultChecked={
                checked === undefined ? defaultChecked : undefined
              }
              disabled={disabled}
              onChange={handleChange}
              onBlur={handleBlur}
              className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none flex size-full items-center justify-center rounded-full border transition-[border-color,box-shadow,background-color] duration-150',
                'peer-focus-visible:border-ring peer-focus-visible:ring-4 peer-focus-visible:ring-ring/15',
                'peer-disabled:cursor-not-allowed peer-disabled:bg-muted peer-disabled:opacity-60',
                'peer-checked:[&>span]:scale-100 peer-checked:[&>span]:opacity-100',
                hasError &&
                  'border-destructive peer-focus-visible:ring-destructive/15',
                getRadioControlClasses(variant, highContrast, 'peer'),
                className,
              )}
            >
              <span
                className={cn(
                  'block scale-0 rounded-full opacity-0 transition-[transform,opacity] duration-150',
                  sizeStyles.dot,
                  dotColor,
                )}
              />
            </span>
          </div>

          {(label || description) && (
            <div className="min-w-0 flex-1 space-y-0.5">
              {label && (
                <Label
                  htmlFor={radioId}
                  required={required}
                  className={cn(
                    'block cursor-pointer leading-snug font-medium text-foreground select-none',
                    disabled && 'cursor-not-allowed opacity-60',
                    sizeStyles.label,
                  )}
                >
                  {label}
                </Label>
              )}
              {description && (
                <p
                  className={cn(
                    'text-xs leading-relaxed text-muted-foreground',
                    disabled && 'opacity-60',
                  )}
                >
                  {description}
                </p>
              )}
            </div>
          )}
        </div>

        <FormError errorMessage={errorMessage} />
      </div>
    );
  },
);
RadioBase.displayName = 'RadioBase';

function ControlledRadio<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  value,
  forwardedRef,
  onCheckedChange,
  onValueChange,
  onBlur,
  error,
  ...props
}: RadioProps<TFieldValues, TName> & {
  control: Control<TFieldValues>;
  name: TName;
  forwardedRef: React.ForwardedRef<HTMLInputElement>;
}) {
  const { field, fieldState } = useController({ control, name });
  const targetValue = value !== undefined ? String(value) : '';
  const isChecked =
    field.value !== undefined &&
    field.value !== null &&
    String(field.value) === targetValue;

  return (
    <RadioBase
      {...props}
      ref={forwardedRef}
      name={field.name}
      value={value}
      checked={isChecked}
      onCheckedChange={(nextChecked: boolean) => {
        if (nextChecked) {
          field.onChange(value ?? targetValue);
        }
        onCheckedChange?.(nextChecked);
      }}
      onValueChange={(nextValue: string) => {
        onValueChange?.(nextValue);
      }}
      onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
        field.onBlur();
        onBlur?.(e);
      }}
      error={error ?? fieldState.error}
    />
  );
}

/**
 * Radio Component (Radix Themes UI):
 * - Hỗ trợ `useState` độc lập (`checked` + `onCheckedChange` / `onValueChange` / `onChange`)
 * - Hỗ trợ uncontrolled native radio grouping (`name` + `defaultChecked`)
 * - Hỗ trợ `react-hook-form` qua `registration={register(...)}`
 * - Hỗ trợ `react-hook-form` qua `control` + `name` (`useController`)
 */
export const Radio = React.forwardRef(function Radio<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: RadioProps<TFieldValues, TName>,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  if (props.control && props.name) {
    return (
      <ControlledRadio<TFieldValues, TName>
        {...props}
        control={props.control}
        name={props.name}
        forwardedRef={ref}
      />
    );
  }

  return <RadioBase {...props} ref={ref} />;
}) as <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: RadioProps<TFieldValues, TName> & {
    ref?: React.Ref<HTMLInputElement>;
  },
) => React.ReactElement;

interface RadioGroupContextValue {
  size: RadioSize;
  variant: RadioVariant;
  highContrast: boolean;
  hasError: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({
  size: 'md',
  variant: 'surface',
  highContrast: false,
  hasError: false,
});

export type RadioGroupItemProps = Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>,
  'children'
> & {
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: RadioSize;
  variant?: RadioVariant;
  highContrast?: boolean;
  containerClassName?: string;
};

export const RadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Item>,
  RadioGroupItemProps
>(
  (
    {
      id,
      value,
      label,
      description,
      size,
      variant,
      highContrast,
      disabled,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const context = React.useContext(RadioGroupContext);
    const resolvedSize = size ?? context.size;
    const resolvedVariant = variant ?? context.variant;
    const resolvedHighContrast = highContrast ?? context.highContrast;

    const generatedId = React.useId();
    const itemId = id ?? `${value}-${generatedId}`;
    const sizeStyles = SIZE_CLASSES[resolvedSize];
    const dotColor = getRadioDotColor(resolvedVariant, resolvedHighContrast);

    return (
      <div
        className={cn(
          'flex gap-2.5',
          description ? 'items-start' : 'items-center',
          containerClassName,
        )}
      >
        <RadioGroupPrimitive.Item
          ref={ref}
          id={itemId}
          value={value}
          disabled={disabled}
          className={cn(
            'peer flex shrink-0 cursor-pointer items-center justify-center rounded-full border transition-[border-color,box-shadow,background-color] duration-150 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60',
            context.hasError &&
              'border-destructive focus-visible:ring-destructive/15',
            getRadioControlClasses(
              resolvedVariant,
              resolvedHighContrast,
              'data',
            ),
            sizeStyles.circle,
            description && 'mt-0.5',
            className,
          )}
          {...props}
        >
          <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
            <span
              className={cn('block rounded-full', sizeStyles.dot, dotColor)}
            />
          </RadioGroupPrimitive.Indicator>
        </RadioGroupPrimitive.Item>

        {(label || description) && (
          <div className="min-w-0 flex-1 space-y-0.5">
            {label && (
              <Label
                htmlFor={itemId}
                className={cn(
                  'block cursor-pointer leading-snug font-medium text-foreground select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-60',
                  sizeStyles.label,
                )}
              >
                {label}
              </Label>
            )}
            {description && (
              <p
                className={cn(
                  'text-xs leading-relaxed text-muted-foreground',
                  disabled && 'opacity-60',
                )}
              >
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  },
);
RadioGroupItem.displayName = 'RadioGroupItem';

export type RadioGroupBaseProps = Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>,
  'value' | 'defaultValue' | 'onValueChange'
> & {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: FieldWrapperPassThroughProps['error'];
  options?: RadioOption[];
  size?: RadioSize;
  variant?: RadioVariant;
  highContrast?: boolean;
  orientation?: 'horizontal' | 'vertical';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  registration?: Partial<UseFormRegisterReturn>;
  containerClassName?: string;
};

export type RadioGroupProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = RadioGroupBaseProps & {
  control?: Control<TFieldValues>;
  name?: TName;
};

const RadioGroupBase = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupBaseProps
>(
  (
    {
      label,
      description,
      error,
      options,
      size = 'md',
      variant = 'surface',
      highContrast = false,
      orientation = 'vertical',
      value,
      defaultValue,
      onValueChange,
      onBlur,
      registration,
      name,
      disabled,
      required,
      className,
      containerClassName,
      children,
      ...props
    },
    ref,
  ) => {
    const labelId = React.useId();
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState<string>(
      defaultValue ?? '',
    );
    const resolvedValue = isControlled ? value : internalValue;

    const hiddenInputRef = React.useRef<HTMLInputElement | null>(null);
    const regRef = registration?.ref;

    const handleHiddenInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        hiddenInputRef.current = node;
        if (typeof regRef === 'function') {
          regRef(node);
        }
        if (node && !isControlled && node.value) {
          setInternalValue((prev: string) =>
            prev === node.value ? prev : node.value,
          );
        }
      },
      [isControlled, regRef],
    );

    React.useEffect(() => {
      const form = hiddenInputRef.current?.form;
      if (!form) return;

      const handleReset = () => {
        setInternalValue(defaultValue ?? '');
      };

      form.addEventListener('reset', handleReset);
      return () => form.removeEventListener('reset', handleReset);
    }, [defaultValue]);

    const handleValueChange = (nextValue: string) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }

      const input = hiddenInputRef.current;
      if (input) {
        input.value = nextValue;
        const changeEvent = {
          target: input,
          currentTarget: input,
          type: 'change',
        } as React.ChangeEvent<HTMLInputElement>;
        registration?.onChange?.(changeEvent);
      }

      onValueChange?.(nextValue);
    };

    const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      onBlur?.(e);
      const input = hiddenInputRef.current;
      if (input && registration?.onBlur) {
        registration.onBlur({
          target: input,
          currentTarget: input,
          type: 'blur',
        } as React.FocusEvent<HTMLInputElement>);
      }
    };

    const errorMessage = extractErrorMessage(error);
    const contextValue = React.useMemo<RadioGroupContextValue>(
      () => ({
        size,
        variant,
        highContrast,
        hasError: Boolean(error),
      }),
      [size, variant, highContrast, error],
    );

    return (
      <div className={cn('space-y-1.5', containerClassName)}>
        {(label || description) && (
          <div className="space-y-0.5">
            {label && (
              <Label id={labelId} required={required} className="block">
                {label}
              </Label>
            )}
            {description && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}

        <input
          ref={handleHiddenInputRef}
          type="text"
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          name={registration?.name ?? name}
          defaultValue={defaultValue ?? ''}
          disabled={disabled}
          className="pointer-events-none sr-only"
          onChange={() => {}}
        />

        <RadioGroupContext.Provider value={contextValue}>
          <RadioGroupPrimitive.Root
            ref={ref}
            value={resolvedValue}
            onValueChange={handleValueChange}
            onBlur={handleBlur}
            orientation={orientation}
            disabled={disabled}
            aria-labelledby={label ? labelId : undefined}
            aria-required={required}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              orientation === 'horizontal'
                ? 'flex flex-wrap items-center gap-4'
                : 'grid gap-2.5',
              className,
            )}
            {...props}
          >
            {options
              ? options.map((option: RadioOption) => (
                  <RadioGroupItem
                    key={option.value}
                    value={option.value}
                    label={option.label}
                    description={option.description}
                    disabled={disabled || option.disabled}
                  />
                ))
              : children}
          </RadioGroupPrimitive.Root>
        </RadioGroupContext.Provider>

        <FormError errorMessage={errorMessage} />
      </div>
    );
  },
);
RadioGroupBase.displayName = 'RadioGroupBase';

function ControlledRadioGroup<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  forwardedRef,
  onValueChange,
  onBlur,
  error,
  ...props
}: RadioGroupProps<TFieldValues, TName> & {
  control: Control<TFieldValues>;
  name: TName;
  forwardedRef: React.ForwardedRef<
    React.ComponentRef<typeof RadioGroupPrimitive.Root>
  >;
}) {
  const { field, fieldState } = useController({ control, name });

  return (
    <RadioGroupBase
      {...props}
      ref={forwardedRef}
      name={field.name}
      value={
        field.value !== undefined && field.value !== null
          ? String(field.value)
          : ''
      }
      onValueChange={(nextValue: string) => {
        field.onChange(nextValue);
        onValueChange?.(nextValue);
      }}
      onBlur={(e: React.FocusEvent<HTMLDivElement>) => {
        field.onBlur();
        onBlur?.(e);
      }}
      error={error ?? fieldState.error}
    />
  );
}

/**
 * RadioGroup Component (Radix UI RadioGroup + Radix Themes Variants):
 * - Hỗ trợ khai báo qua `options` hoặc custom `<RadioGroupItem />` children
 * - Hỗ trợ `useState` độc lập (`value` + `onValueChange`)
 * - Hỗ trợ `react-hook-form` qua `registration={register(...)}` hoặc `control` + `name`
 */
export const RadioGroup = React.forwardRef(function RadioGroup<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: RadioGroupProps<TFieldValues, TName>,
  ref: React.ForwardedRef<React.ComponentRef<typeof RadioGroupPrimitive.Root>>,
) {
  if (props.control && props.name) {
    return (
      <ControlledRadioGroup<TFieldValues, TName>
        {...props}
        control={props.control}
        name={props.name}
        forwardedRef={ref}
      />
    );
  }

  return <RadioGroupBase {...props} ref={ref} />;
}) as <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: RadioGroupProps<TFieldValues, TName> & {
    ref?: React.Ref<React.ComponentRef<typeof RadioGroupPrimitive.Root>>;
  },
) => React.ReactElement;
