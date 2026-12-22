import * as React from 'react';

import { Meta, StoryObj } from '@storybook/react';

import { Button } from '@/components/ui/button';

import { SettingsDialog } from './settings-dialog';

const meta: Meta<typeof SettingsDialog> = {
  title: 'Components/Layouts/Settings',
  component: SettingsDialog,
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof SettingsDialog>;

export const Default: Story = {
  render: () => {
    return (
      <div className="flex flex-col items-center gap-4 p-8">
        <SettingsDialog />
      </div>
    );
  },
};

export const CustomTrigger: Story = {
  render: () => {
    return (
      <div className="flex flex-col items-center gap-4 p-8">
        <SettingsDialog
          trigger={
            <Button variant="default" size="lg">
              Tùy biến hiển thị
            </Button>
          }
        />
      </div>
    );
  },
};
