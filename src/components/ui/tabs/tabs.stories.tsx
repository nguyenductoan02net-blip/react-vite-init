import { Meta, StoryObj } from '@storybook/react';
import * as React from 'react';

import { Button } from '@/components/ui/button';

import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Components/UI/Tabs',
  component: Tabs,
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof Tabs>;

// Demo chính xác theo ví dụ Account & Password của Radix UI
export const RadixAccountPasswordDemo: Story = {
  render: () => (
    <Tabs
      defaultValue="account"
      className="flex w-95 flex-col rounded-xl border border-border bg-card p-6 shadow-sm"
    >
      <Tabs.List
        className="flex shrink-0 border-b border-border"
        aria-label="Quản lý tài khoản"
        variant="line"
      >
        <Tabs.Trigger variant="line" value="account">
          Tài khoản
        </Tabs.Trigger>
        <Tabs.Trigger variant="line" value="password">
          Mật khẩu
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="account" className="pt-4">
        <p className="mb-4 text-sm text-muted-foreground">
          Thay đổi thông tin tài khoản của bạn tại đây. Bấm lưu khi hoàn tất.
        </p>

        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="name"
            >
              Họ và tên
            </label>
            <input
              id="name"
              defaultValue="Nguyễn Văn Toàn"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="username"
            >
              Tên người dùng
            </label>
            <input
              id="username"
              defaultValue="@toannguyen"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button size="sm">Lưu thay đổi</Button>
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="password" className="pt-4">
        <p className="mb-4 text-sm text-muted-foreground">
          Đổi mật khẩu tài khoản của bạn. Sau khi lưu, bạn sẽ cần đăng nhập lại.
        </p>

        <div className="space-y-3">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="current"
            >
              Mật khẩu hiện tại
            </label>
            <input
              id="current"
              type="password"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-semibold text-foreground"
              htmlFor="new"
            >
              Mật khẩu mới
            </label>
            <input
              id="new"
              type="password"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button size="sm">Cập nhật mật khẩu</Button>
          </div>
        </div>
      </Tabs.Content>
    </Tabs>
  ),
};

// Biến thể Pill / Capsule mặc định chuẩn Dashboard
export const PillVariant: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="w-[450px]">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="overview">Tổng quan</TabsTrigger>
        <TabsTrigger value="deliverables">Hạng mục</TabsTrigger>
        <TabsTrigger value="acceptance">Nghiệm thu</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="rounded-lg border p-4">
        <h4 className="font-semibold">Thông tin tổng quan</h4>
        <p className="text-sm text-muted-foreground">
          Chi tiết dự án, tiến độ thực hiện và ngân sách dự toán.
        </p>
      </TabsContent>
      <TabsContent value="deliverables" className="rounded-lg border p-4">
        <h4 className="font-semibold">Danh sách bàn giao</h4>
        <p className="text-sm text-muted-foreground">
          Các tài liệu, mã nguồn và tài sản sản phẩm bàn giao.
        </p>
      </TabsContent>
      <TabsContent value="acceptance" className="rounded-lg border p-4">
        <h4 className="font-semibold">Hồ sơ nghiệm thu</h4>
        <p className="text-sm text-muted-foreground">
          Biên bản nghiệm thu kỹ thuật và trạng thái phê duyệt.
        </p>
      </TabsContent>
    </Tabs>
  ),
};
