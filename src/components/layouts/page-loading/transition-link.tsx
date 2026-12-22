import type { MouseEvent } from 'react';
import { Link as RouterLink, type LinkProps } from 'react-router';

import { cn } from '@/utils/cn';

import { usePageTransition } from './page-transition-provider';

type TransitionLinkProps = Omit<LinkProps, 'to'> & {
  to: string;
};

export const TransitionLink = ({
  to,
  className,
  onClick,
  ...props
}: TransitionLinkProps) => {
  const { isNavigating, navigate } = usePageTransition();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const destination = new URL(to, window.location.href);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (props.target && props.target !== '_self') ||
      destination.origin !== window.location.origin
    ) {
      return;
    }

    event.preventDefault();
    if (!isNavigating) navigate(to);
  };

  return (
    <RouterLink
      {...props}
      to={to}
      onClick={handleClick}
      aria-disabled={isNavigating}
      className={cn(className, isNavigating && 'pointer-events-none')}
    />
  );
};
