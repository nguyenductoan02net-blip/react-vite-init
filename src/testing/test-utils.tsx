import {
  render as rtlRender,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Cookies from 'js-cookie';
import { createMemoryRouter, RouterProvider } from 'react-router';

import { AppProvider } from '@/app/provider';

import {
  createDiscussion as generateDiscussion,
  createUser as generateUser,
} from './data-generators';

export const createUser = async (userProperties?: Record<string, unknown>) => {
  return generateUser(userProperties);
};

export const createDiscussion = async (
  discussionProperties?: Record<string, unknown>,
) => {
  return generateDiscussion(discussionProperties);
};

export const loginAsUser = async (user: Record<string, unknown>) => {
  const jwt = 'mock-jwt-token';
  Cookies.set('bulletproof_react_app_token', jwt);
  return { jwt, user };
};

export const waitForLoadingToFinish = () =>
  waitForElementToBeRemoved(
    () => [
      ...screen.queryAllByTestId(/loading/i),
      ...screen.queryAllByText(/loading/i),
    ],
    { timeout: 4000 },
  );

const initializeUser = async (user?: Record<string, unknown> | null) => {
  if (typeof user === 'undefined') {
    const newUser = await createUser();
    return loginAsUser(newUser);
  } else if (user) {
    return loginAsUser(user);
  } else {
    return null;
  }
};

export const renderApp = async (
  ui: React.ReactElement,
  {
    user,
    url = '/',
    path = '/',
    ...renderOptions
  }: {
    user?: Record<string, unknown> | null;
    url?: string;
    path?: string;
    [key: string]: unknown;
  } = {},
) => {
  const initializedUser = await initializeUser(user);

  const router = createMemoryRouter(
    [
      {
        path,
        element: ui,
      },
    ],
    {
      initialEntries: url ? ['/', url] : ['/'],
      initialIndex: url ? 1 : 0,
    },
  );

  const returnValue = {
    ...rtlRender(ui, {
      wrapper: () => {
        return (
          <AppProvider>
            <RouterProvider router={router} />
          </AppProvider>
        );
      },
      ...renderOptions,
    }),
    user: initializedUser,
  };

  await waitForLoadingToFinish();

  return returnValue;
};

export * from '@testing-library/react';
export { rtlRender, userEvent };
