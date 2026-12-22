import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppNotification } from "@/models/notification";

type NewNotification = Pick<
  AppNotification,
  "id" | "kind" | "title" | "message" | "destination"
>;

type NotificationState = {
  notifications: AppNotification[];
  addNotification: (notification: NewNotification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
};

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      notifications: [],
      addNotification: (notification) =>
        set((state) => {
          if (state.notifications.some((item) => item.id === notification.id)) {
            return state;
          }
          return {
            notifications: [
              {
                ...notification,
                time: "agora",
                group: "Hoje",
                isRead: false,
              },
              ...state.notifications,
            ],
          };
        }),
      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((notification) =>
            notification.id === id
              ? { ...notification, isRead: true }
              : notification,
          ),
        })),
      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((notification) => ({
            ...notification,
            isRead: true,
          })),
        })),
    }),
    {
      name: "deef-notifications",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
