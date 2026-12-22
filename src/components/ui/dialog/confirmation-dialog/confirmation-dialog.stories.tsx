import { Meta, StoryObj } from '@storybook/react';

import { Button } from '@/components/ui/button';

import { ConfirmationDialog } from './confirmation-dialog';

const meta: Meta<typeof ConfirmationDialog> = {
  component: ConfirmationDialog,
};

export default meta;

type Story = StoryObj<typeof ConfirmationDialog>;

export const Danger: Story = {
  args: {
    icon: 'danger',
    title: 'Delete this file?',
    body: 'This file will be permanently deleted from your device and cannot be recovered.',
    confirmButton: <Button variant="destructive">Delete</Button>,
    triggerButton: <Button>Open</Button>,
  },
};

export const Success: Story = {
  args: {
    icon: 'success',
    title: 'Xác nhận hoàn tất đơn hàng?',
    body: 'Xác nhận khách đã nhận được hàng cho đơn DEMO-2612-10? Trạng thái đơn hàng sẽ chuyển sang SUCCESS.',
    confirmButton: (
      <Button className="bg-emerald-600 text-white hover:bg-emerald-700">
        Xác nhận hoàn tất
      </Button>
    ),
    triggerButton: <Button>Open</Button>,
  },
};

export const Warning: Story = {
  args: {
    icon: 'warning',
    title: 'Xác nhận đã lấy hàng?',
    body: 'Đánh dấu chuyến lấy hàng của đơn DEMO-2612-10 đã hoàn tất.',
    confirmButton: (
      <Button className="bg-[#C59B27] text-white hover:bg-[#b0871d]">
        Xác nhận lấy hàng
      </Button>
    ),
    triggerButton: <Button>Open</Button>,
  },
};

export const Info: Story = {
  args: {
    icon: 'info',
    title: 'Confirmation',
    body: 'Hello World',
    confirmButton: <Button>Confirm</Button>,
    triggerButton: <Button>Open</Button>,
  },
};
