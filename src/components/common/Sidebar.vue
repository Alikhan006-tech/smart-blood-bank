<template>
  <aside class="w-64 bg-white shadow-md min-h-screen border-r border-gray-100">
    <div class="p-4">
      <ul class="space-y-1">
        <!-- Donor Links -->
        <template v-if="role === 'donor'">
          <li>
            <router-link to="/donor" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <HomeIcon class="h-5 w-5 mr-3" />
              Dashboard
            </router-link>
          </li>
          <li>
            <router-link to="/donor/profile" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <UserIcon class="h-5 w-5 mr-3" />
              Profile
            </router-link>
          </li>
          <li>
            <router-link to="/donor/history" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <ClockIcon class="h-5 w-5 mr-3" />
              History
            </router-link>
          </li>
        </template>

        <!-- Hospital Links -->
        <template v-if="role === 'hospital'">
          <li>
            <router-link to="/hospital" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <HomeIcon class="h-5 w-5 mr-3" />
              Dashboard
            </router-link>
          </li>
          <li>
            <router-link to="/hospital/profile" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <UserIcon class="h-5 w-5 mr-3" />
              Profile
            </router-link>
          </li>
          <li>
            <router-link to="/hospital/requests" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <ClipboardDocumentListIcon class="h-5 w-5 mr-3" />
              Requests
            </router-link>
          </li>
          <li>
            <router-link to="/hospital/inventory" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <ArchiveBoxIcon class="h-5 w-5 mr-3" />
              Inventory
            </router-link>
          </li>
        </template>

        <!-- Admin Links -->
        <template v-if="role === 'admin'">
          <li>
            <router-link to="/admin" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <HomeIcon class="h-5 w-5 mr-3" />
              Dashboard
            </router-link>
          </li>
          <li>
            <router-link to="/admin/users" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <UsersIcon class="h-5 w-5 mr-3" />
              Users
            </router-link>
          </li>
          <li>
            <router-link to="/admin/reports" class="flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors" active-class="bg-primary-50 text-primary-700" inactive-class="text-gray-600 hover:bg-gray-100">
              <ChartBarIcon class="h-5 w-5 mr-3" />
              Reports
            </router-link>
          </li>
        </template>
      </ul>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../../stores/auth';
import {
  HomeIcon,
  UserIcon,
  ClockIcon,
  BuildingOfficeIcon,
  ClipboardDocumentListIcon,
  ArchiveBoxIcon,
  UsersIcon,
  ChartBarIcon,
} from '@heroicons/vue/24/outline';

const authStore = useAuthStore();
const role = computed(() => authStore.role);
</script>