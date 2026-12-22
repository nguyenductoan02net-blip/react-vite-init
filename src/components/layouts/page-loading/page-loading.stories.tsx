import { Meta, StoryObj } from '@storybook/react';

import { PageLoading } from './page-loading';

const meta: Meta<typeof PageLoading> = {
  component: PageLoading,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;

type Story = StoryObj<typeof PageLoading>;

export const Page: Story = {
  args: {
    variant: 'page',
  },
};

export const Dashboard: Story = {
  args: {
    variant: 'dashboard',
  },
};
