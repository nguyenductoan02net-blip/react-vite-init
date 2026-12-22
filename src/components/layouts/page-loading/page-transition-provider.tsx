import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router';

import { PageLoading } from './page-loading';

type Transition = {
  pathname: string;
  startedAt: number;
};

type PageTransitionContextValue = {
  isNavigating: boolean;
  navigate: (href: string, options?: { replace?: boolean }) => void;
};

const PageTransitionContext = createContext<PageTransitionContextValue | null>(
  null,
);
const MIN_VISIBLE_MS = 250;
const BEFORE_NAVIGATION_MS = 40;
const MAX_TIMEOUT_MS = 3000;

export const PageTransitionProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const routerNavigate = useNavigate();
  const { pathname } = useLocation();
  const [transition, setTransition] = useState<Transition | null>(null);
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navigate = useCallback(
    (href: string, options?: { replace?: boolean }) => {
      const targetPathname = new URL(href, window.location.href).pathname;
      const changeRoute = () => {
        routerNavigate(href, { replace: options?.replace });
      };

      if (targetPathname === pathname) {
        changeRoute();
        return;
      }

      if (navigationTimer.current) clearTimeout(navigationTimer.current);
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);

      setTransition({ pathname: targetPathname, startedAt: Date.now() });
      navigationTimer.current = setTimeout(changeRoute, BEFORE_NAVIGATION_MS);

      // Timeout dự phòng: tự động tắt overlay nếu sau 3s chưa chuyển trang
      fallbackTimer.current = setTimeout(() => {
        setTransition(null);
      }, MAX_TIMEOUT_MS);
    },
    [pathname, routerNavigate],
  );

  useEffect(() => {
    if (!transition || pathname !== transition.pathname) return;

    if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    const remaining = Math.max(
      0,
      MIN_VISIBLE_MS - (Date.now() - transition.startedAt),
    );
    const timer = setTimeout(() => setTransition(null), remaining);
    return () => clearTimeout(timer);
  }, [pathname, transition]);

  useEffect(
    () => () => {
      if (navigationTimer.current) clearTimeout(navigationTimer.current);
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    },
    [],
  );

  return (
    <PageTransitionContext.Provider
      value={{ isNavigating: !!transition, navigate }}
    >
      {children}
      {transition && <PageLoading />}
    </PageTransitionContext.Provider>
  );
};

export const usePageTransition = () => {
  const context = useContext(PageTransitionContext);
  if (!context)
    throw new Error(
      'usePageTransition must be used inside PageTransitionProvider',
    );
  return context;
};
