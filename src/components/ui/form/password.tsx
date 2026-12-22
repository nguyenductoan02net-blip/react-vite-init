import * as React from 'react';
import { type UseFormRegisterReturn } from 'react-hook-form';

import { Eye, EyeOff } from 'lucide-react';

import { cn } from '@/utils/cn';

import { FieldWrapper, FieldWrapperPassThroughProps } from './field-wrapper';

export type PasswordProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> &
  FieldWrapperPassThroughProps & {
    registration: Partial<UseFormRegisterReturn>;
  };

const Password = React.forwardRef<HTMLInputElement, PasswordProps>(
  (
    { className, label, error, required, registration, disabled, id, ...props },
    ref,
  ) => {
    const [isVisible, setIsVisible] = React.useState(false);
    const inputId = id ?? registration?.name;

    return (
      <FieldWrapper
        id={inputId}
        label={label}
        error={error}
        required={required}
      >
        <div className="relative">
          <input
            id={inputId}
            aria-required={required}
            className={cn(
              'flex h-11 w-full rounded-xl border border-input bg-card py-2 pr-11 pl-3.5 text-sm text-foreground shadow-xs transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-muted-foreground/80 hover:border-ring/50 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/15 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15',
              className,
            )}
            ref={ref}
            aria-invalid={!!error}
            disabled={disabled}
            {...registration}
            {...props}
            type={isVisible ? 'text' : 'password'}
          />
          <button
            type="button"
            aria-label={isVisible ? 'Hide password' : 'Show password'}
            aria-pressed={isVisible}
            disabled={disabled}
            onClick={() => setIsVisible((visible) => !visible)}
            className="absolute inset-y-0 right-1.5 my-auto flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isVisible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </FieldWrapper>
    );
  },
);
Password.displayName = 'Password';

export { Password };
