import { cva, type VariantProps } from 'class-variance-authority';
import { Tabs as RadixTabs } from 'radix-ui';
import * as React from 'react';

import { cn } from '@/utils/cn';

const Tabs = RadixTabs.Root;

const tabsListVariants = cva(
  'inline-flex items-center justify-center text-muted-foreground',
  {
    variants: {
      variant: {
        default: 'h-10 rounded-lg bg-muted p-1',
        line: 'w-full justify-start gap-6 rounded-none border-b border-border bg-transparent p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type TabsListProps = React.ComponentPropsWithoutRef<
  typeof RadixTabs.List
> &
  VariantProps<typeof tabsListVariants>;

const TabsList = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.List>,
  TabsListProps
>(({ className, variant = 'default', ...props }, ref) => (
  <RadixTabs.List
    ref={ref}
    className={cn(tabsListVariants({ variant }), className)}
    {...props}
  />
));
TabsList.displayName = RadixTabs.List.displayName;

const tabsTriggerVariants = cva(
  'inline-flex items-center justify-center text-sm font-medium whitespace-nowrap transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default:
          'rounded-md px-3 py-1.5 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs',
        line: 'relative h-11 border-b-2 border-transparent px-1 pt-2 pb-3 font-medium text-muted-foreground hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=active]:shadow-none',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type TabsTriggerProps = React.ComponentPropsWithoutRef<
  typeof RadixTabs.Trigger
> &
  VariantProps<typeof tabsTriggerVariants>;

const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.Trigger>,
  TabsTriggerProps
>(({ className, variant = 'default', ...props }, ref) => (
  <RadixTabs.Trigger
    ref={ref}
    className={cn(tabsTriggerVariants({ variant }), className)}
    {...props}
  />
));
TabsTrigger.displayName = RadixTabs.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ComponentRef<typeof RadixTabs.Content>,
  React.ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(({ className, ...props }, ref) => (
  <RadixTabs.Content
    ref={ref}
    className={cn(
      'mt-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden',
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = RadixTabs.Content.displayName;

// Attach sub-components for <Tabs.Root>, <Tabs.List>, etc. syntax support
type TabsComponent = typeof Tabs & {
  Root: typeof Tabs;
  List: typeof TabsList;
  Trigger: typeof TabsTrigger;
  Content: typeof TabsContent;
};

const TabsCompound = Tabs as TabsComponent;
TabsCompound.Root = Tabs;
TabsCompound.List = TabsList;
TabsCompound.Trigger = TabsTrigger;
TabsCompound.Content = TabsContent;

export {
  TabsCompound as Tabs,
  Tabs as TabsRoot,
  TabsList,
  TabsTrigger,
  TabsContent,
};
