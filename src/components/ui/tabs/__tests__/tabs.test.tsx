import * as React from 'react';

import { rtlRender, screen, userEvent } from '@/testing/test-utils';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';

describe('Tabs Component', () => {
  test('should render active tab content by default', () => {
    rtlRender(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2">Content 2</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText('Content 1')).toBeInTheDocument();
    expect(screen.queryByText('Content 2')).not.toBeInTheDocument();
  });

  test('should switch content when another tab is clicked', async () => {
    rtlRender(
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Account settings</TabsContent>
        <TabsContent value="password">Password settings</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText('Account settings')).toBeInTheDocument();
    expect(screen.queryByText('Password settings')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Password' }));

    expect(screen.queryByText('Account settings')).not.toBeInTheDocument();
    expect(screen.getByText('Password settings')).toBeInTheDocument();
  });

  test('should support compound syntax <Tabs.List>, <Tabs.Trigger>, <Tabs.Content>', async () => {
    rtlRender(
      <Tabs defaultValue="first">
        <Tabs.List variant="line">
          <Tabs.Trigger variant="line" value="first">
            First Tab
          </Tabs.Trigger>
          <Tabs.Trigger variant="line" value="second">
            Second Tab
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="first">First Content</Tabs.Content>
        <Tabs.Content value="second">Second Content</Tabs.Content>
      </Tabs>,
    );

    expect(screen.getByText('First Content')).toBeInTheDocument();
    expect(screen.queryByText('Second Content')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Second Tab' }));

    expect(screen.getByText('Second Content')).toBeInTheDocument();
  });

  test('should not switch tab when trigger is disabled', async () => {
    rtlRender(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Active</TabsTrigger>
          <TabsTrigger value="tab2" disabled>
            Disabled
          </TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Active Content</TabsContent>
        <TabsContent value="tab2">Disabled Content</TabsContent>
      </Tabs>,
    );

    const disabledTab = screen.getByRole('tab', { name: 'Disabled' });
    expect(disabledTab).toBeDisabled();

    await userEvent.click(disabledTab);

    expect(screen.getByText('Active Content')).toBeInTheDocument();
    expect(screen.queryByText('Disabled Content')).not.toBeInTheDocument();
  });
});
