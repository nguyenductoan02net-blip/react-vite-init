import * as React from 'react';

import { Slider as SliderPrimitive } from 'radix-ui';

import { cn } from '@/utils/cn';

const Slider = React.forwardRef<
  React.ComponentRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SliderPrimitive.Root
    ref={ref}
    className={cn(
      'relative flex w-full touch-none items-center select-none',
      className,
    )}
    {...props}
  >
    <SliderPrimitive.Track className="relative h-2.5 w-full grow overflow-hidden rounded-full bg-secondary dark:bg-slate-800">
      <SliderPrimitive.Range className="absolute h-full bg-primary transition-all duration-75" />
    </SliderPrimitive.Track>
    <SliderPrimitive.Thumb className="block size-5 cursor-grab rounded-full border-2 border-primary bg-background shadow-md ring-offset-background transition-transform hover:scale-115 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden active:scale-95 active:cursor-grabbing disabled:pointer-events-none disabled:opacity-50" />
  </SliderPrimitive.Root>
));
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
