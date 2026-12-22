import { Meta, StoryObj } from '@storybook/react';
import { Home, Settings, User, Bell, Shield, FolderGit2 } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';

import {
  Sidebar,
  SidebarRoot,
  SidebarTrigger,
  SidebarContent,
  SidebarHeader,
  SidebarBody,
  SidebarFooter,
  SidebarTitle,
  SidebarDescription,
} from './sidebar';

const meta: Meta<typeof Sidebar> = {
  title: 'Components/UI/Sidebar',
  component: Sidebar,
  parameters: {
    layout: 'centered',
  },
};

export default meta;

type Story = StoryObj<typeof Sidebar>;

const DemoNavigation = () => (
  <nav className="flex flex-col gap-1">
    {[
      { label: 'Tổng quan', icon: Home, active: true },
      { label: 'Dự án', icon: FolderGit2, active: false },
      { label: 'Người dùng', icon: User, active: false },
      { label: 'Thông báo', icon: Bell, active: false },
      { label: 'Phân quyền', icon: Shield, active: false },
      { label: 'Cài đặt hệ thống', icon: Settings, active: false },
    ].map((item) => (
      <button
        key={item.label}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          item.active
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
        }`}
      >
        <item.icon className="size-4 shrink-0" />
        <span>{item.label}</span>
      </button>
    ))}
  </nav>
);

export const LeftSidebar: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false);

    return (
      <div className="flex flex-col items-center gap-4">
        <Button onClick={() => setOpen(true)}>Mở Sidebar Bên Trái</Button>
        <Sidebar
          open={open}
          onOpenChange={setOpen}
          side="left"
          title="Quản lý dự án"
          description="Hệ thống điều phối và nghiệm thu"
          footer={
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Phiên bản 1.0.0</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Đóng
              </Button>
            </div>
          }
        >
          <DemoNavigation />
        </Sidebar>
      </div>
    );
  },
};

export const RightSidebar: Story = {
  render: () => {
    const [open, setOpen] = React.useState(false);

    return (
      <div className="flex flex-col items-center gap-4">
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Mở Sidebar Bên Phải
        </Button>
        <Sidebar
          open={open}
          onOpenChange={setOpen}
          side="right"
          size="lg"
          title="Chi tiết phê duyệt"
          description="Thông tin nghiệm thu và lịch sử xử lý"
          footer={
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOpen(false)}
              >
                Hủy
              </Button>
              <Button size="sm">Xác nhận</Button>
            </div>
          }
        >
          <div className="space-y-4 text-sm text-foreground">
            <div className="rounded-lg border p-4">
              <p className="font-semibold">Trạng thái: Đang chờ duyệt</p>
              <p className="text-xs text-muted-foreground">
                Cập nhật 5 phút trước
              </p>
            </div>
            <p className="text-muted-foreground">
              Nội dung bên dưới được làm mờ bởi lớp backdrop overlay khi sidebar
              trượt ra.
            </p>
          </div>
        </Sidebar>
      </div>
    );
  },
};

export const CompoundUsage: Story = {
  render: () => {
    return (
      <SidebarRoot>
        <SidebarTrigger asChild>
          <Button variant="outline">Mở Compound Sidebar</Button>
        </SidebarTrigger>
        <SidebarContent side="left" size="default">
          <SidebarHeader>
            <SidebarTitle>Menu Hệ Thống</SidebarTitle>
            <SidebarDescription>
              Điều hướng nhanh các chức năng
            </SidebarDescription>
          </SidebarHeader>
          <SidebarBody>
            <DemoNavigation />
          </SidebarBody>
          <SidebarFooter>
            <p className="text-xs text-muted-foreground">
              Footer tùy biến linh hoạt
            </p>
          </SidebarFooter>
        </SidebarContent>
      </SidebarRoot>
    );
  },
};
