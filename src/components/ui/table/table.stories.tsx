import { Meta, StoryObj } from '@storybook/react';

import { Table } from './table';

const meta: Meta<typeof Table> = {
  title: 'Components/Table',
  component: Table,
};

export default meta;

type GoalItem = {
  id: string;
  createdAt: number;
  order: number;
  title: string;
  weight: string;
  cycleType: string;
  startPoint: string;
  target: string;
};

type GoalStory = StoryObj<typeof Table<GoalItem>>;

const goalColumns = [
  {
    title: '#',
    field: 'order' as const,
    className: 'w-12 text-center',
  },
  {
    title: 'Tên mục tiêu',
    field: 'title' as const,
  },
  {
    title: 'Trọng số',
    field: 'weight' as const,
  },
  {
    title: 'Loại chu kỳ',
    field: 'cycleType' as const,
  },
  {
    title: 'Khởi điểm',
    field: 'startPoint' as const,
  },
  {
    title: 'Mục tiêu',
    field: 'target' as const,
  },
  {
    title: 'Thao tác',
    className: 'w-24 text-center',
    Cell: () => <span className="text-xs text-muted-foreground">—</span>,
  },
];

export const EmptyState: GoalStory = {
  args: {
    data: [],
    columns: goalColumns,
    emptyText: 'Không có dữ liệu',
    showToolbar: true,
    pagination: {
      currentPage: 1,
      totalPages: 1,
      pageSize: 10,
      totalCount: 0,
      pageSizeOptions: [10, 20, 50, 100],
      onPageChange: (page) => console.log('Change to page', page),
      onPageSizeChange: (size) => console.log('Change page size', size),
    },
  },
};

type User = {
  id: string;
  createdAt: number;
  name: string;
  title: string;
  role: string;
  email: string;
};

type UserStory = StoryObj<typeof Table<User>>;

const userData: User[] = [
  {
    id: '1',
    createdAt: Date.now(),
    name: 'Jane Cooper',
    title: 'Regional Paradigm Technician',
    role: 'Admin',
    email: 'jane.cooper@example.com',
  },
  {
    id: '2',
    createdAt: Date.now(),
    name: 'Cody Fisher',
    title: 'Product Directives Officer',
    role: 'Owner',
    email: 'cody.fisher@example.com',
  },
  {
    id: '3',
    createdAt: Date.now(),
    name: 'Esther Howard',
    title: 'Forward Response Developer',
    role: 'Member',
    email: 'esther.howard@example.com',
  },
];

export const WithData: UserStory = {
  args: {
    data: userData,
    columns: [
      {
        title: 'Tên',
        field: 'name',
      },
      {
        title: 'Chức danh',
        field: 'title',
      },
      {
        title: 'Vai trò',
        field: 'role',
      },
      {
        title: 'Email',
        field: 'email',
      },
    ],
    pagination: {
      currentPage: 1,
      totalPages: 3,
      pageSize: 10,
      totalCount: 25,
      pageSizeOptions: [10, 20, 50, 100],
      onPageChange: (page) => console.log('Page:', page),
      onPageSizeChange: (size) => console.log('Page size:', size),
    },
  },
};
