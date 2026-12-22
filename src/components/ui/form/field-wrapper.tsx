import * as React from 'react';
import {
  type FieldError,
  type FieldErrorsImpl,
  type Merge,
} from 'react-hook-form';

import { Error } from './error';
import { Label } from './label';

type FieldWrapperProps = {
  id?: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>> | undefined;
  required?: boolean;
};

export type FieldWrapperPassThroughProps = Omit<
  FieldWrapperProps,
  'className' | 'children'
>;

export const FieldWrapper = (props: FieldWrapperProps) => {
  const { id, label, error, required, children } = props;
  const message =
    error && 'message' in error && typeof error.message === 'string'
      ? error.message
      : undefined;

  return (
    <div className="space-y-1.5">
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <div className={label ? 'mt-1' : undefined}>{children}</div>
      <Error errorMessage={message} />
    </div>
  );
};
