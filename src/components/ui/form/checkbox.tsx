import * as React from 'react';
import {
  type Control,
  type FieldPath,
  type FieldValues,
  useController,
  type UseFormRegisterReturn,
} from 'react-hook-form';

import { Check, Minus } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';

import { cn } from '@/utils/cn';

import { Error as FormError } from './error';
import { type FieldWrapperPassThroughProps } from './field-wrapper';
import { Label } from './label';

export type CheckboxSize = 'sm' | 'md' | 'lg';
export type CheckboxCheckedState = boolean | 'indeterminate';

const SIZE_CLASSES: Record<
  CheckboxSize,
  { box: string; icon: string; label: string }
> = {
  sm: {
    box: 'size-4 rounded-[4px]',
    icon: 'size-3',
    label: 'text-xs',
  },
  md: {
    box: 'size-[18px] rounded-[5px]',
    icon: 'size-3.5',
    label: 'text-sm',
  },
  lg: {
    box: 'size-5 rounded-[6px]',
    icon: 'size-4',
    label: 'text-base',
  },
};

export type CheckboxBaseProps = Omit<
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
  'checked' | 'defaultChecked' | 'onCheckedChange' | 'onChange' | 'children'
> & {
  id?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: FieldWrapperPassThroughProps['error'];
  size?: CheckboxSize;
  checked?: CheckboxCheckedState;
  defaultChecked?: CheckboxCheckedState;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  registration?: Partial<UseFormRegisterReturn>;
  className?: string;
  containerClassName?: string;
};

export type CheckboxProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = CheckboxBaseProps & {
  control?: Control<TFieldValues>;
  name?: TName;
};

const CheckboxBase = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  CheckboxBaseProps
>(
  (
    {
      id,
      name,
      label,
      description,
      error,
      required,
      size = 'md',
      checked,
      defaultChecked,
      onCheckedChange,
      onChange,
      onBlur,
      registration,
      disabled,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const checkboxId = id ?? registration?.name ?? name ?? generatedId;

    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] =
      React.useState<CheckboxCheckedState>(defaultChecked ?? false);
    const resolvedChecked = isControlled ? checked : internalChecked;

    const hiddenInputRef = React.useRef<HTMLInputElement | null>(null);
    const regRef = registration?.ref;

    const handleHiddenInputRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        hiddenInputRef.current = node;
        if (typeof regRef === 'function') {
          regRef(node);
        }
        if (node && !isControlled) {
          setInternalChecked((prev: CheckboxCheckedState) =>
            prev === node.checked ? prev : node.checked,
          );
        }
      },
      [isControlled, regRef],
    );

    React.useEffect(() => {
      const form = hiddenInputRef.current?.form;
      if (!form) return;

      const handleReset = () => {
        setInternalChecked(defaultChecked ?? false);
      };

      form.addEventListener('reset', handleReset);
      return () => form.removeEventListener('reset', handleReset);
    }, [defaultChecked]);

    const handleCheckedChange = (nextState: CheckboxCheckedState) => {
      const nextBool = nextState === true;

      if (!isControlled) {
        setInternalChecked(nextState);
      }

      const input = hiddenInputRef.current;
      if (input) {
        input.checked = nextBool;
        const changeEvent = {
          target: input,
          currentTarget: input,
          type: 'change',
        } as React.ChangeEvent<HTMLInputElement>;
        registration?.onChange?.(changeEvent);
        onChange?.(changeEvent);
      }

      onCheckedChange?.(nextBool);
    };

    const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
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

    const errorMessage =
      error && 'message' in error && typeof error.message === 'string'
        ? error.message
        : undefined;

    const sizeStyles = SIZE_CLASSES[size];

    return (
      <div className={cn('space-y-1', containerClassName)}>
        <div
          className={cn(
            'flex gap-2.5',
            description ? 'items-start' : 'items-center',
          )}
        >
          <input
            ref={handleHiddenInputRef}
            type="checkbox"
            name={registration?.name ?? name}
            defaultChecked={defaultChecked === true}
            disabled={disabled}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none sr-only"
            onChange={() => {}}
          />

          <CheckboxPrimitive.Root
            ref={ref}
            id={checkboxId}
            checked={resolvedChecked}
            onCheckedChange={handleCheckedChange}
            onBlur={handleBlur}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-required={required}
            className={cn(
              'peer flex shrink-0 cursor-pointer items-center justify-center border border-input bg-card text-primary-foreground shadow-xs transition-[border-color,box-shadow,background-color] duration-150 hover:border-ring/60 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
              sizeStyles.box,
              description && 'mt-0.5',
              className,
            )}
            {...props}
          >
            <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
              {resolvedChecked === 'indeterminate' ? (
                <Minus
                  className={sizeStyles.icon}
                  strokeWidth={3}
                  aria-hidden="true"
                />
              ) : (
                <Check
                  className={sizeStyles.icon}
                  strokeWidth={3}
                  aria-hidden="true"
                />
              )}
            </CheckboxPrimitive.Indicator>
          </CheckboxPrimitive.Root>

          {(label || description) && (
            <div className="min-w-0 flex-1 space-y-0.5">
              {label && (
                <Label
                  htmlFor={checkboxId}
                  required={required}
                  className={cn(
                    'block cursor-pointer leading-snug font-medium text-foreground select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-60',
                    sizeStyles.label,
                  )}
                >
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
        </div>

        <FormError errorMessage={errorMessage} />
      </div>
    );
  },
);
CheckboxBase.displayName = 'CheckboxBase';

function ControlledCheckbox<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  forwardedRef,
  onCheckedChange,
  onBlur,
  error,
  ...props
}: CheckboxProps<TFieldValues, TName> & {
  control: Control<TFieldValues>;
  name: TName;
  forwardedRef: React.ForwardedRef<
    React.ComponentRef<typeof CheckboxPrimitive.Root>
  >;
}) {
  const { field, fieldState } = useController({ control, name });
  const controlledChecked: CheckboxCheckedState =
    field.value === 'indeterminate' ? 'indeterminate' : Boolean(field.value);

  return (
    <CheckboxBase
      {...props}
      ref={forwardedRef}
      name={field.name}
      checked={controlledChecked}
      onCheckedChange={(nextChecked: boolean) => {
        field.onChange(nextChecked);
        onCheckedChange?.(nextChecked);
      }}
      onBlur={(e: React.FocusEvent<HTMLButtonElement>) => {
        field.onBlur();
        onBlur?.(e);
      }}
      error={error ?? fieldState.error}
    />
  );
}

/**
 * Checkbox Component (Radix UI Checkbox):
 * - Hỗ trợ `useState` độc lập (`checked` + `onCheckedChange` hoặc `onChange`)
 * - Hỗ trợ `react-hook-form` qua `registration={register(...)}` giống `Input`/`Select`
 * - Hỗ trợ `react-hook-form` qua `control` + `name` (`useController`)
 */
export const Checkbox = React.forwardRef(function Checkbox<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: CheckboxProps<TFieldValues, TName>,
  ref: React.ForwardedRef<React.ComponentRef<typeof CheckboxPrimitive.Root>>,
) {
  if (props.control && props.name) {
    return (
      <ControlledCheckbox<TFieldValues, TName>
        {...props}
        control={props.control}
        name={props.name}
        forwardedRef={ref}
      />
    );
  }

  return <CheckboxBase {...props} ref={ref} />;
}) as <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: CheckboxProps<TFieldValues, TName> & {
    ref?: React.Ref<React.ComponentRef<typeof CheckboxPrimitive.Root>>;
  },
) => React.ReactElement;
