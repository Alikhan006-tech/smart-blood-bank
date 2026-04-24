<template>
  <nav class="bg-white shadow">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between h-16">
        <div class="flex items-center">
          <h1 class="text-xl font-semibold text-gray-800">Smart Blood Bank</h1>
        </div>
        <div class="flex items-center space-x-4">
          <!-- Notifications -->
          <div class="relative" v-if="user">
            <button @click="showNotifications = !showNotifications" class="relative p-1 rounded-full hover:bg-gray-100">
              <BellIcon class="h-6 w-6 text-gray-600" />
              <span v-if="unreadCount > 0" class="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">{{ unreadCount }}</span>
            </button>
            <div v-if="showNotifications" class="origin-top-right absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
              <div class="py-2">
                <div class="px-4 py-2 text-sm font-semibold text-gray-700 border-b">Notifications</div>
                <div v-if="notifications.length === 0" class="px-4 py-3 text-sm text-gray-500">No new notifications</div>
                <div v-for="notif in notifications" :key="notif.id" class="px-4 py-3 hover:bg-gray-50 border-b last:border-b-0" :class="{ 'bg-blue-50': !notif.read }">
                  <p class="text-sm text-gray-800">{{ notif.message }}</p>
                  <p class="text-xs text-gray-500 mt-1">{{ notif.time }}</p>
                </div>
                <div class="px-4 py-2 text-xs text-center text-blue-600 hover:text-blue-800 cursor-pointer" @click="markAllRead">Mark all as read</div>
              </div>
            </div>
          </div>
          <span v-if="user" class="text-sm text-gray-700">Welcome, {{ user.name }}</span>
          <button
            v-if="user"
            @click="handleLogout"
            class="text-sm text-red-600 hover:text-red-800"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue'
import { BellIcon } from '@heroicons/vue/24/outline'
import { useAuthStore } from '../../stores/auth'
import { useNotificationStore } from '../../stores/notification'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const notifStore = useNotificationStore()
const router = useRouter()

const user = computed(() => authStore.user)
const unreadCount = computed(() => notifStore.unreadCount)
const notifications = computed(() => notifStore.notifications)

const showNotifications = ref(false)

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const markAllRead = () => {
  notifications.value.forEach(n => { n.read = true })
  showNotifications.value = false
}
</script>