import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const DEFAULT_NOTIFICATION_WIDTH = 560;
export const MIN_NOTIFICATION_WIDTH = 440;
export const MAX_NOTIFICATION_WIDTH = 900;

export const clampNotificationWidth = (width: number): number =>
  Math.min(
    Math.max(Math.round(width), MIN_NOTIFICATION_WIDTH),
    MAX_NOTIFICATION_WIDTH,
  );

interface NotificationPreferencesState {
  floatingEnabled: boolean;
  sidebarWidth: number;
  setFloatingEnabled: (enabled: boolean) => void;
  setSidebarWidth: (width: number) => void;
}

export const useNotificationPreferencesStore =
  create<NotificationPreferencesState>()(
    persist(
      (set) => ({
        floatingEnabled: true,
        sidebarWidth: DEFAULT_NOTIFICATION_WIDTH,
        setFloatingEnabled: (floatingEnabled: boolean) =>
          set({ floatingEnabled }),
        setSidebarWidth: (sidebarWidth: number) =>
          set({ sidebarWidth: clampNotificationWidth(sidebarWidth) }),
      }),
      {
        name: 'app-notification-preferences',
      },
    ),
  );
