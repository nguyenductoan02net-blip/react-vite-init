import '@testing-library/jest-dom/vitest';

import * as React from 'react';
import { useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { Input } from '@/components/ui/form';
import { useNotifications } from '@/components/ui/notifications';
import {
  collectFormErrorMessages,
  useFormInvalidHandler,
  useNotifyFormValidationError,
} from '@/hooks/use-form-invalid-handler';
import { rtlRender } from '@/testing/test-utils';

const sampleSchema = z.object({
  customer_name: z.string().min(1, 'validation.required'),
  email: z.string().email('Email không hợp lệ'),
});

type SampleInput = z.infer<typeof sampleSchema>;

function SampleForm({ defaultEmail = 'invalid' }: { defaultEmail?: string }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SampleInput>({
    resolver: zodResolver(sampleSchema),
    defaultValues: { customer_name: '', email: defaultEmail },
  });
  const handleInvalid = useFormInvalidHandler();

  return (
    <form noValidate onSubmit={handleSubmit(vi.fn(), handleInvalid)}>
      <Input
        id="sample-name"
        label="Tên khách"
        registration={register('customer_name')}
        error={errors.customer_name}
      />
      <Input
        id="sample-email"
        label="Email"
        registration={register('email')}
        error={errors.email}
      />
      <button type="submit">Gửi</button>
    </form>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  useNotifications.setState({ notifications: [] });
});

describe('collectFormErrorMessages', () => {
  it('collects nested object, array, and root messages while guarding against circular refs', () => {
    const fakeEl = document.createElement('input');
    const cyclicNode: Record<string, unknown> = {
      message: 'validation.required',
      ref: fakeEl,
    };
    cyclicNode.self = cyclicNode;

    const errors = {
      sender: cyclicNode,
      packages: [
        undefined,
        {
          items: [{ item_name: { message: 'Item name required' } }],
        },
      ],
      extra: {
        root: { message: 'Root list invalid' },
      },
    };

    const result = collectFormErrorMessages(errors);
    expect(result.firstRef).toBe(fakeEl);
    expect(result.messages).toEqual([
      'validation.required',
      'Item name required',
      'Root list invalid',
    ]);
  });
});

describe('useFormInvalidHandler', () => {
  it('emits translated toast notification and scrolls to first invalid field', async () => {
    const scrollIntoViewMock = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

    rtlRender(<SampleForm defaultEmail="invalid-email" />);

    fireEvent.click(screen.getByRole('button', { name: 'Gửi' }));

    await waitFor(() => {
      const notifications = useNotifications.getState().notifications;
      expect(notifications).toHaveLength(1);
      expect(notifications[0]).toMatchObject({
        type: 'error',
        title: 'Thông tin chưa hợp lệ',
        message: 'Trường này là bắt buộc. (+1 lỗi khác)',
      });
    });

    await waitFor(() => {
      expect(scrollIntoViewMock).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center',
      });
    });
  });

  it('emits single error message without extra count when only one error exists', async () => {
    const scrollIntoViewMock = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

    rtlRender(<SampleForm defaultEmail="valid@example.com" />);

    fireEvent.click(screen.getByRole('button', { name: 'Gửi' }));

    await waitFor(() => {
      const notifications = useNotifications.getState().notifications;
      expect(notifications).toHaveLength(1);
      expect(notifications[0]).toMatchObject({
        type: 'error',
        title: 'Thông tin chưa hợp lệ',
        message: 'Trường này là bắt buộc.',
      });
    });
  });
});

function ManualErrorForm() {
  const notifyFormValidationError = useNotifyFormValidationError();
  const [errorKey, setErrorKey] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const key = 'validation.required';
    setErrorKey(key);
    notifyFormValidationError(key, e.currentTarget);
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      {errorKey && <div role="alert">{errorKey}</div>}
      <button type="submit">Lưu</button>
    </form>
  );
}

describe('useNotifyFormValidationError', () => {
  it('translates key, emits error toast notification, and scrolls to alert inside form', async () => {
    const scrollIntoViewMock = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

    rtlRender(<ManualErrorForm />);
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }));

    await waitFor(() => {
      const notifications = useNotifications.getState().notifications;
      expect(notifications).toHaveLength(1);
      expect(notifications[0]).toMatchObject({
        type: 'error',
        title: 'Thông tin chưa hợp lệ',
        message: 'Trường này là bắt buộc.',
      });
    });

    await waitFor(() => {
      expect(scrollIntoViewMock).toHaveBeenCalledWith({
        behavior: 'smooth',
        block: 'center',
      });
    });
  });
});
