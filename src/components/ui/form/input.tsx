import * as React from 'react';
import { type UseFormRegisterReturn } from 'react-hook-form';

import { cn } from '@/utils/cn';
import {
  DEFAULT_NUMBER_FORMAT_OPTIONS,
  formatNumberDisplay,
  type NumberFormatOptions,
  parseFormattedNumber,
} from '@/utils/format';

import { FieldWrapper, FieldWrapperPassThroughProps } from './field-wrapper';

const NUMBER_PASTE_UNSIGNED_REGEX = /^\d*(\.\d*)?$/;
const NUMBER_PASTE_SIGNED_REGEX = /^-?\d*(\.\d*)?$/;

const BASE_INPUT_CLASSNAME =
  'flex h-11 w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm text-foreground shadow-xs transition-[border-color,box-shadow,background-color] duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/80 hover:border-ring/50 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15';

const assignRef = <T,>(ref: React.Ref<T> | undefined, value: T | null) => {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
    return;
  }
  (ref as React.RefObject<T | null>).current = value;
};

const createPatchedChangeEvent = (
  e: React.SyntheticEvent<HTMLInputElement>,
  nextRaw: string,
): React.ChangeEvent<HTMLInputElement> => {
  const patchedTarget = new Proxy(e.currentTarget, {
    get(target: HTMLInputElement, prop: PropertyKey) {
      if (prop === 'value') return nextRaw;
      const val = Reflect.get(target, prop, target);
      return typeof val === 'function' ? val.bind(target) : val;
    },
  });
  return Object.assign(Object.create(Object.getPrototypeOf(e) as object), e, {
    type: 'change',
    target: patchedTarget,
    currentTarget: patchedTarget,
  }) as React.ChangeEvent<HTMLInputElement>;
};

export type { NumberFormatOptions };

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> &
  FieldWrapperPassThroughProps & {
    className?: string;
    icon?: React.ReactNode;
    registration?: Partial<UseFormRegisterReturn>;
    allowNegative?: boolean;
    formatNumber?: boolean | NumberFormatOptions;
  };

type FormattedInputInternalProps = Omit<InputProps, 'formatNumber'> & {
  formatOptions: Required<NumberFormatOptions>;
  forwardedRef: React.ForwardedRef<HTMLInputElement>;
};

const FormattedInput = ({
  className,
  icon,
  label,
  error,
  required,
  registration,
  id,
  name,
  allowNegative = false,
  min,
  inputMode,
  value,
  defaultValue,
  onChange,
  onBlur,
  onKeyDown,
  onPaste,
  onWheel,
  onCompositionStart,
  onCompositionEnd,
  formatOptions,
  forwardedRef,
  ...props
}: FormattedInputInternalProps) => {
  const {
    maxDecimals,
    thousandSeparator,
    decimalSeparator,
    acceptDotAsDecimal,
  } = formatOptions;
  const registrationName = registration?.name;
  const registrationRef = registration?.ref;
  const registrationOnChange = registration?.onChange;
  const registrationOnBlur = registration?.onBlur;

  const inputId = id ?? registrationName ?? name;
  const isControlled = value !== undefined;
  const initialRaw =
    defaultValue !== undefined && defaultValue !== null
      ? String(defaultValue)
      : '';
  const permitsNegative =
    allowNegative || (min !== undefined && Number(min) < 0);

  const [internalRaw, setInternalRaw] = React.useState<string>(initialRaw);
  const [composingValue, setComposingValue] = React.useState<string | null>(
    null,
  );
  const [cursorSyncTick, setCursorSyncTick] = React.useState<number>(0);

  const visibleInputRef = React.useRef<HTMLInputElement | null>(null);
  const hiddenInputRef = React.useRef<HTMLInputElement | null>(null);
  const patchedHiddenElRef = React.useRef<HTMLInputElement | null>(null);
  const trackedRawRef = React.useRef<string>(initialRaw);
  const isComposingRef = React.useRef<boolean>(false);
  const pendingCursorRef = React.useRef<number | null>(null);
  const registrationRefRef = React.useRef(registrationRef);
  const forwardedRefRef = React.useRef(forwardedRef);

  React.useLayoutEffect(() => {
    registrationRefRef.current = registrationRef;
    forwardedRefRef.current = forwardedRef;
  });

  const currentRaw = isControlled
    ? value === null
      ? ''
      : String(value)
    : internalRaw;
  const displayValue = formatNumberDisplay(currentRaw, formatOptions);

  React.useLayoutEffect(() => {
    if (pendingCursorRef.current === null) return;
    const pos = pendingCursorRef.current;
    pendingCursorRef.current = null;
    const inputEl = visibleInputRef.current;
    if (inputEl && document.activeElement === inputEl) {
      inputEl.setSelectionRange(pos, pos);
    }
  }, [displayValue, cursorSyncTick]);

  const attachVisibleInput = React.useCallback(
    (el: HTMLInputElement | null) => {
      visibleInputRef.current = el;
      assignRef(forwardedRefRef.current, el);
    },
    [],
  );

  const attachHiddenInput = React.useCallback((el: HTMLInputElement | null) => {
    hiddenInputRef.current = el;

    if (el && patchedHiddenElRef.current !== el) {
      patchedHiddenElRef.current = el;
      const nativeDescriptor = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      );

      // Expose canonical unformatted number to react-hook-form get/setValue/reset
      Object.defineProperty(el, 'value', {
        configurable: true,
        enumerable: true,
        get() {
          return trackedRawRef.current;
        },
        set(next: string) {
          const normalized = next == null ? '' : String(next);
          trackedRawRef.current = normalized;
          nativeDescriptor?.set?.call(this, normalized);
          setInternalRaw((prev: string) =>
            prev === normalized ? prev : normalized,
          );
        },
      });

      Object.defineProperty(el, 'focus', {
        configurable: true,
        writable: true,
        value: (focusOptions?: FocusOptions) => {
          visibleInputRef.current?.focus(focusOptions);
        },
      });
    }

    if (!el) {
      assignRef(registrationRefRef.current, null);
    }
  }, []);

  React.useLayoutEffect(() => {
    if (hiddenInputRef.current && registrationRef) {
      assignRef(registrationRef, hiddenInputRef.current);
    }
  }, [registrationRef]);

  const emitHiddenChange = (nextRaw: string): void => {
    const hiddenEl = hiddenInputRef.current;
    if (!hiddenEl) return;

    trackedRawRef.current = nextRaw;
    const nativeSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    nativeSetter?.call(hiddenEl, nextRaw);

    const syntheticEvent = {
      target: hiddenEl,
      currentTarget: hiddenEl,
      type: 'change',
    } as unknown as React.ChangeEvent<HTMLInputElement>;
    registrationOnChange?.(syntheticEvent);
  };

  const countSignificantChars = (segment: string): number => {
    let count = 0;
    for (const ch of segment) {
      if ((ch >= '0' && ch <= '9') || ch === decimalSeparator || ch === '-') {
        count += 1;
      }
    }
    return count;
  };

  const applyFormattedValue = (
    rawInput: string,
    cursorPos: number,
    event: React.SyntheticEvent<HTMLInputElement>,
  ): void => {
    const prefix = rawInput.slice(0, cursorPos);
    const trimmedPrefix = prefix.replace(/\s+/g, '');
    const startsWithDec =
      trimmedPrefix.startsWith(decimalSeparator) ||
      trimmedPrefix.startsWith(`-${decimalSeparator}`);
    const significantBeforeCursor =
      countSignificantChars(prefix) + (startsWithDec ? 1 : 0);

    const nextRaw = parseFormattedNumber(rawInput, {
      ...formatOptions,
      allowNegative: permitsNegative,
    });
    const nextDisplay = formatNumberDisplay(nextRaw, formatOptions);

    if (nextDisplay === displayValue && rawInput !== displayValue) {
      pendingCursorRef.current = Math.max(
        0,
        cursorPos - (rawInput.length - displayValue.length),
      );
      setCursorSyncTick((n: number) => n + 1);
    } else {
      let targetPos = nextDisplay.length;
      if (significantBeforeCursor === 0) {
        targetPos = 0;
      } else {
        let seen = 0;
        for (let i = 0; i < nextDisplay.length; i += 1) {
          const ch = nextDisplay[i];
          if (
            (ch >= '0' && ch <= '9') ||
            ch === decimalSeparator ||
            ch === '-'
          ) {
            seen += 1;
            if (seen >= significantBeforeCursor) {
              targetPos = i + 1;
              break;
            }
          }
        }
      }
      pendingCursorRef.current = targetPos;
      if (nextDisplay === displayValue) {
        setCursorSyncTick((n: number) => n + 1);
      }
    }

    if (nextRaw !== currentRaw) {
      if (!isControlled) {
        setInternalRaw(nextRaw);
        emitHiddenChange(nextRaw);
      }
      onChange?.(createPatchedChangeEvent(event, nextRaw));
    }
  };

  const applyFormattedInput = (
    inputEl: HTMLInputElement,
    event: React.SyntheticEvent<HTMLInputElement>,
  ): void => {
    applyFormattedValue(
      inputEl.value,
      inputEl.selectionStart ?? inputEl.value.length,
      event,
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.nativeEvent.isComposing) {
      onKeyDown?.(e);
      return;
    }

    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const selected =
        start !== null && end !== null
          ? e.currentTarget.value.slice(start, end)
          : '';
      const hasSecondDecimal =
        e.key === decimalSeparator &&
        (maxDecimals <= 0 ||
          (e.currentTarget.value.includes(decimalSeparator) &&
            !selected.includes(decimalSeparator)));
      const isBlockedMinus =
        e.key === '-' &&
        (!permitsNegative ||
          start !== 0 ||
          (e.currentTarget.value.includes('-') && !selected.includes('-')));

      if (acceptDotAsDecimal && decimalSeparator === ',' && e.key === '.') {
        e.preventDefault();
        if (
          maxDecimals <= 0 ||
          (e.currentTarget.value.includes(decimalSeparator) &&
            !selected.includes(decimalSeparator))
        ) {
          return;
        }
        const selStart = start ?? e.currentTarget.value.length;
        const selEnd = end ?? e.currentTarget.value.length;
        const nextTyped = `${e.currentTarget.value.slice(0, selStart)}${decimalSeparator}${e.currentTarget.value.slice(selEnd)}`;
        applyFormattedValue(nextTyped, selStart + 1, e);
        return;
      }
      if (
        e.key === 'e' ||
        e.key === 'E' ||
        e.key === '+' ||
        e.key === thousandSeparator ||
        hasSecondDecimal ||
        isBlockedMinus
      ) {
        e.preventDefault();
        return;
      }
      if (
        e.key === 'Backspace' &&
        start !== null &&
        start === end &&
        start > 1 &&
        e.currentTarget.value[start - 1] === thousandSeparator
      ) {
        e.currentTarget.setSelectionRange(start - 1, start - 1);
      }
      if (
        e.key === 'Delete' &&
        start !== null &&
        start === end &&
        start < e.currentTarget.value.length - 1 &&
        e.currentTarget.value[start] === thousandSeparator
      ) {
        e.currentTarget.setSelectionRange(start + 1, start + 1);
      }
    }
    onKeyDown?.(e);
  };

  const handleCompositionStart = (
    e: React.CompositionEvent<HTMLInputElement>,
  ): void => {
    isComposingRef.current = true;
    onCompositionStart?.(e);
  };

  const handleCompositionEnd = (
    e: React.CompositionEvent<HTMLInputElement>,
  ): void => {
    isComposingRef.current = false;
    setComposingValue(null);
    applyFormattedInput(e.currentTarget, e);
    onCompositionEnd?.(e);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const inputEl = e.currentTarget;
    const isNativeComposing = Boolean(
      (e.nativeEvent as InputEvent | undefined)?.isComposing,
    );
    if (isComposingRef.current || isNativeComposing) {
      setComposingValue(inputEl.value);
      return;
    }

    if (composingValue !== null) {
      setComposingValue(null);
    }
    applyFormattedInput(inputEl, e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>): void => {
    isComposingRef.current = false;
    setComposingValue(null);
    if (currentRaw.endsWith('.') || currentRaw === '-') {
      const cleaned = currentRaw === '-' ? '' : currentRaw.slice(0, -1);
      const finalCleaned = cleaned === '-' ? '' : cleaned;
      if (!isControlled) {
        setInternalRaw(finalCleaned);
        emitHiddenChange(finalCleaned);
      }
      onChange?.(createPatchedChangeEvent(e, finalCleaned));
    }

    const hiddenEl = hiddenInputRef.current;
    if (hiddenEl && registrationOnBlur) {
      const syntheticBlur = {
        target: hiddenEl,
        currentTarget: hiddenEl,
        type: 'blur',
      } as unknown as React.FocusEvent<HTMLInputElement>;
      registrationOnBlur(syntheticBlur);
    }

    onBlur?.(e);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
    const pasted = e.clipboardData.getData('text').trim();
    if (pasted) {
      const parsed = parseFormattedNumber(pasted, {
        ...formatOptions,
        allowNegative: permitsNegative,
      });
      if (!parsed || parsed === '-') {
        e.preventDefault();
        return;
      }
    }
    onPaste?.(e);
  };

  const handleWheel = (e: React.WheelEvent<HTMLInputElement>): void => {
    e.currentTarget.blur();
    onWheel?.(e);
  };

  const visibleInputElement = (
    <input
      id={inputId}
      name={!isControlled && registration ? undefined : name}
      min={min}
      aria-required={required}
      type="text"
      inputMode={inputMode ?? 'decimal'}
      autoComplete="off"
      className={cn(BASE_INPUT_CLASSNAME, icon && 'pl-9', className)}
      ref={attachVisibleInput}
      aria-invalid={!!error}
      value={composingValue ?? displayValue}
      {...props}
      onKeyDown={handleKeyDown}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onChange={handleChange}
      onBlur={handleBlur}
      onPaste={handlePaste}
      onWheel={handleWheel}
    />
  );

  return (
    <FieldWrapper id={inputId} label={label} error={error} required={required}>
      {!isControlled && registration && (
        <input
          type="hidden"
          name={registrationName}
          ref={attachHiddenInput}
          defaultValue={initialRaw}
        />
      )}
      {icon ? (
        <div className="relative w-full">
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 items-center text-muted-foreground',
              props.disabled && 'opacity-50',
            )}
          >
            {icon}
          </span>
          {visibleInputElement}
        </div>
      ) : (
        visibleInputElement
      )}
    </FieldWrapper>
  );
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      icon,
      type,
      label,
      error,
      required,
      registration,
      allowNegative = false,
      formatNumber,
      min,
      step,
      inputMode,
      onKeyDown,
      onPaste,
      onWheel,
      ...props
    },
    ref,
  ) => {
    if (formatNumber) {
      const resolvedOptions: Required<NumberFormatOptions> = {
        ...DEFAULT_NUMBER_FORMAT_OPTIONS,
        ...(typeof formatNumber === 'object' ? formatNumber : {}),
      };
      return (
        <FormattedInput
          className={className}
          icon={icon}
          label={label}
          error={error}
          required={required}
          registration={registration}
          allowNegative={allowNegative}
          min={min}
          inputMode={inputMode}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onWheel={onWheel}
          formatOptions={resolvedOptions}
          forwardedRef={ref}
          {...props}
        />
      );
    }

    const inputId = props.id ?? registration?.name;
    const isNumberType = type === 'number';
    const permitsNegative =
      allowNegative || (min !== undefined && Number(min) < 0);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
      if (isNumberType && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const isBlockedSign =
          e.key === '+' || (!permitsNegative && e.key === '-');
        if (e.key === 'e' || e.key === 'E' || isBlockedSign) {
          e.preventDefault();
          return;
        }
      }
      onKeyDown?.(e);
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
      if (isNumberType) {
        const pasted = e.clipboardData.getData('text').trim();
        const pattern = permitsNegative
          ? NUMBER_PASTE_SIGNED_REGEX
          : NUMBER_PASTE_UNSIGNED_REGEX;
        if (pasted && !pattern.test(pasted)) {
          e.preventDefault();
          return;
        }
      }
      onPaste?.(e);
    };

    const handleWheel = (e: React.WheelEvent<HTMLInputElement>): void => {
      if (isNumberType) {
        e.currentTarget.blur();
      }
      onWheel?.(e);
    };

    const inputElement = (
      <input
        aria-required={required}
        type={type}
        min={min}
        step={isNumberType ? (step ?? 'any') : step}
        inputMode={isNumberType ? (inputMode ?? 'decimal') : inputMode}
        className={cn(BASE_INPUT_CLASSNAME, icon && 'pl-9', className)}
        ref={ref}
        aria-invalid={!!error}
        {...registration}
        {...props}
        id={inputId}
        onKeyDown={isNumberType || onKeyDown ? handleKeyDown : undefined}
        onPaste={isNumberType || onPaste ? handlePaste : undefined}
        onWheel={isNumberType || onWheel ? handleWheel : undefined}
      />
    );

    return (
      <FieldWrapper
        id={inputId}
        label={label}
        error={error}
        required={required}
      >
        {icon ? (
          <div className="relative w-full">
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 items-center text-muted-foreground',
                props.disabled && 'opacity-50',
              )}
            >
              {icon}
            </span>
            {inputElement}
          </div>
        ) : (
          inputElement
        )}
      </FieldWrapper>
    );
  },
);
Input.displayName = 'Input';

export { Input };

