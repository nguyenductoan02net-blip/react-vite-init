import { z } from 'zod';

import { rtlRender, screen, userEvent, waitFor } from '@/testing/test-utils';

import { Form } from '../form';
import { Password } from '../password';

const schema = z.object({ password: z.string().min(1, 'Required') });

test('toggles visibility and submits the registered password', async () => {
  const handleSubmit = vi.fn();

  rtlRender(
    <Form onSubmit={handleSubmit} schema={schema}>
      {({ register, formState }) => (
        <>
          <Password
            label="Password"
            error={formState.errors.password}
            registration={register('password')}
          />
          <button type="submit">Submit</button>
        </>
      )}
    </Form>,
  );

  const input = screen.getByLabelText('Password', { selector: 'input' });
  expect(input).toHaveAttribute('type', 'password');

  await userEvent.type(input, 'my-secret');
  await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
  expect(input).toHaveAttribute('type', 'text');

  await userEvent.click(screen.getByRole('button', { name: 'Hide password' }));
  expect(input).toHaveAttribute('type', 'password');

  await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
  await waitFor(() =>
    expect(handleSubmit).toHaveBeenCalledWith(
      { password: 'my-secret' },
      expect.anything(),
    ),
  );
});
