import { defineStore } from "pinia";
import * as notificationService from "../services/notification";

export const useNotificationStore = defineStore("notification", {
  state: () => ({
    notifications: [],
    loading: false,
    error: null,
  }),
  getters: {
    unreadCount: (state) =>
      state.notifications.filter((n) => !n.is_read).length,
  },
  actions: {
    async fetchNotifications() {
      this.loading = true;
      try {
        const response = await notificationService.getNotifications();
        this.notifications = response.data;
      } catch (error) {
        this.error =
          error.response?.data?.message || "Failed to fetch notifications";
      } finally {
        this.loading = false;
      }
    },
    async markAsRead(id) {
      try {
        await notificationService.markAsRead(id);
        const notif = this.notifications.find((n) => n.id === id);
        if (notif) notif.is_read = true;
      } catch (error) {
        this.error = error.response?.data?.message || "Failed to mark as read";
      }
    },
    async markAllAsRead() {
      try {
        await notificationService.markAllAsRead();
        this.notifications.forEach((n) => (n.is_read = true));
      } catch (error) {
        this.error =
          error.response?.data?.message || "Failed to mark all as read";
      }
    },
    async clearAll() {
      try {
        await notificationService.deleteAll();
        this.notifications = [];
      } catch (error) {
        console.error("Failed to clear notifications", error);
      }
    },
  },
});
