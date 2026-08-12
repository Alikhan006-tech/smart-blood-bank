<template>
  <nav class="bg-white shadow-md sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16 items-center">
        <!-- Logo -->
        <div class="flex items-center space-x-3">
          <div
            class="w-12 h-12 bg-white-600 rounded-full flex items-center justify-center shadow-lg"
          >
            <span class="text-3xl leading-none">🩸</span>
          </div>

          <span class="text-xl font-bold text-gray-800">
            Smart Blood Bank
          </span>
        </div>

        <!-- Right Side -->
        <div
          v-if="authStore.isAuthenticated"
          class="flex items-center space-x-4"
        >
          <!-- Notifications -->
          <div class="relative">
            <button
              @click="toggleNotifications"
              class="p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <BellIcon class="h-6 w-6 text-gray-600" />
              <span
                v-if="unreadCount > 0"
                class="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full"
              >
                {{ unreadCount }}
              </span>
            </button>

            <div
              v-if="showNotifications"
              class="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"
            >
              <div class="py-2">
                <div
                  class="px-4 py-2 text-sm font-semibold text-gray-700 border-b"
                >
                  Notifications
                </div>

                <div
                  v-if="notifications.length === 0"
                  class="px-4 py-3 text-sm text-gray-500"
                >
                  No new notifications
                </div>

                <div
                  v-for="notif in notifications"
                  :key="notif.id"
                  class="px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                  :class="{ 'bg-blue-50': !notif.is_read }"
                >
                  <p class="text-sm text-gray-800">
                    {{ notif.message }}
                  </p>
                  <p class="text-xs text-gray-500 mt-1">
                    {{ formatTime(notif.created_at) }}
                  </p>
                </div>

                <div
                  v-if="notifications.length > 0"
                  class="px-4 py-2 text-xs text-center text-primary-600 hover:text-primary-800 cursor-pointer"
                  @click="markAllRead"
                >
                  Mark all as read
                </div>

                <div
                  v-if="notifications.length > 0"
                  class="px-4 py-2 text-xs text-center text-red-600 hover:text-red-800 cursor-pointer"
                  @click="clearAll"
                >
                  Clear all
                </div>
              </div>
            </div>
          </div>

          <span class="text-sm text-gray-700">
            {{ authStore.user?.name || "User" }}
          </span>

          <button
            @click="logout"
            class="text-sm text-primary-600 hover:text-primary-800 font-medium transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { BellIcon } from "@heroicons/vue/24/outline";
import { useAuthStore } from "../../stores/auth";
import { useNotificationStore } from "../../stores/notification";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const notifStore = useNotificationStore();
const router = useRouter();

const showNotifications = ref(false);

const notifications = computed(() => notifStore.notifications);
const unreadCount = computed(() => notifStore.unreadCount);

const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value;

  if (showNotifications.value) {
    notifStore.fetchNotifications();
  }
};

const markAllRead = async () => {
  await notifStore.markAllAsRead();
  showNotifications.value = false;
};

const clearAll = async () => {
  if (confirm("Delete all notifications?")) {
    await notifStore.clearAll();
    showNotifications.value = false;
  }
};

const formatTime = (dateString) => {
  if (!dateString) return "";

  const date = new Date(dateString);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const logout = () => {
  authStore.logout();
  router.push("/login");
};

onMounted(() => {
  if (authStore.isAuthenticated) {
    notifStore.fetchNotifications();
  }
});
</script>