import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Cross2Icon } from '@radix-ui/react-icons';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/utils/cn';

const sidebarVariants = cva(
  'fixed inset-y-0 z-50 flex h-full flex-col border-border bg-card text-card-foreground shadow-2xl transition ease-in-out data-[state=closed]:duration-300 data-[state=closed]:animate-out data-[state=open]:duration-500 data-[state=open]:animate-in',
  {
    variants: {
      side: {
        left: 'left-0 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left',
        right:
          'right-0 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
      },
      size: {
        sm: 'w-64 max-w-[80vw]',
        default: 'w-72 max-w-[85vw] sm:w-80',
        lg: 'w-80 max-w-[90vw] sm:w-96',
        xl: 'w-96 max-w-[95vw] sm:w-120',
        full: 'w-screen',
      },
    },
    defaultVariants: {
      side: 'left',
      size: 'default',
    },
  },
);

const SidebarRoot = DialogPrimitive.Root;
const SidebarTrigger = DialogPrimitive.Trigger;
const SidebarPortal = DialogPrimitive.Portal;
const SidebarClose = DialogPrimitive.Close;

const SidebarOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/40 backdrop-blur-md transition-opacity duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
      className,
    )}
    {...props}
  />
));
SidebarOverlay.displayName = 'SidebarOverlay';

export type SidebarContentProps = React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> &
  VariantProps<typeof sidebarVariants> & {
    showCloseButton?: boolean;
  };

const SidebarContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  SidebarContentProps
>(
  (
    {
      side = 'left',
      size = 'default',
      className,
      children,
      showCloseButton = true,
      ...props
    },
    ref,
  ) => (
    <SidebarPortal>
      <SidebarOverlay />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(sidebarVariants({ side, size }), className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SidebarClose
            aria-label="Close sidebar"
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden disabled:pointer-events-none"
          >
            <Cross2Icon className="size-4" />
            <span className="sr-only">Close sidebar</span>
          </SidebarClose>
        )}
      </DialogPrimitive.Content>
    </SidebarPortal>
  ),
);
SidebarContent.displayName = 'SidebarContent';

const SidebarHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'flex h-16 shrink-0 items-center justify-between border-b border-border px-6',
      className,
    )}
    {...props}
  />
);
SidebarHeader.displayName = 'SidebarHeader';

const SidebarBody = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('flex-1 overflow-y-auto px-6 py-4', className)}
    {...props}
  />
);
SidebarBody.displayName = 'SidebarBody';

const SidebarFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('shrink-0 border-t border-border px-6 py-4', className)}
    {...props}
  />
);
SidebarFooter.displayName = 'SidebarFooter';

const SidebarTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'text-lg font-semibold tracking-tight text-foreground',
      className,
    )}
    {...props}
  />
));
SidebarTitle.displayName = 'SidebarTitle';

const SidebarDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
SidebarDescription.displayName = 'SidebarDescription';

export type SidebarProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  side?: 'left' | 'right';
  size?: 'sm' | 'default' | 'lg' | 'xl' | 'full';
  title?: React.ReactNode;
  description?: React.ReactNode;
  triggerButton?: React.ReactElement;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
};

export const Sidebar = ({
  open,
  onOpenChange,
  defaultOpen,
  side = 'left',
  size = 'default',
  title,
  description,
  triggerButton,
  children,
  footer,
  className,
  showCloseButton = true,
}: SidebarProps) => {
  return (
    <SidebarRoot
      open={open}
      onOpenChange={onOpenChange}
      defaultOpen={defaultOpen}
    >
      {triggerButton && (
        <SidebarTrigger asChild>{triggerButton}</SidebarTrigger>
      )}
      <SidebarContent
        side={side}
        size={size}
        className={className}
        showCloseButton={showCloseButton}
      >
        {(title || description) && (
          <SidebarHeader>
            <div className="space-y-1">
              {title &&
                (typeof title === 'string' ? (
                  <SidebarTitle>{title}</SidebarTitle>
                ) : (
                  title
                ))}
              {description &&
                (typeof description === 'string' ? (
                  <SidebarDescription>{description}</SidebarDescription>
                ) : (
                  description
                ))}
            </div>
          </SidebarHeader>
        )}
        <SidebarBody>{children}</SidebarBody>
        {footer && <SidebarFooter>{footer}</SidebarFooter>}
      </SidebarContent>
    </SidebarRoot>
  );
};

export {
  SidebarRoot,
  SidebarTrigger,
  SidebarPortal,
  SidebarOverlay,
  SidebarContent,
  SidebarHeader,
  SidebarBody,
  SidebarFooter,
  SidebarTitle,
  SidebarDescription,
  SidebarClose,
  sidebarVariants,
};
