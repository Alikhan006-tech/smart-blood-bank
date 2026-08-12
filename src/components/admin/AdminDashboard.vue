<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Admin Dashboard</h2>
      <p class="text-gray-500">System overview</p>
    </div>

    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
    </div>

    <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
      {{ error }}
    </div>

    <div v-else>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="stat-card">
          <div class="bg-blue-100 rounded-full p-3">
            <UsersIcon class="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Users</p>
            <p class="text-2xl font-bold">{{ stats.totalUsers || 0 }}</p>
            <p class="text-xs text-gray-500">Donors: {{ stats.totalDonors }} | Hospitals: {{ stats.totalHospitals }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="bg-yellow-100 rounded-full p-3">
            <ClipboardDocumentListIcon class="h-6 w-6 text-yellow-600" />
          </div>
          <div>
            <p class="text-sm text-gray-500">Blood Requests</p>
            <p class="text-2xl font-bold">{{ stats.totalRequests || 0 }}</p>
            <p class="text-xs text-gray-500">Pending: {{ stats.pendingRequests }} | Fulfilled: {{ stats.fulfilledRequests }}</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="bg-red-100 rounded-full p-3">
            <BeakerIcon class="h-6 w-6 text-red-600" />
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Blood Units</p>
            <p class="text-2xl font-bold">{{ stats.totalBloodUnits || 0 }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue';
import { useAdminStore } from '../../stores/admin';
import { UsersIcon, ClipboardDocumentListIcon, BeakerIcon } from '@heroicons/vue/24/outline';

const adminStore = useAdminStore();
const loading = computed(() => adminStore.loading);
const error = computed(() => adminStore.error);
const stats = computed(() => adminStore.stats || {});

onMounted(() => {
  adminStore.fetchStats();
});
</script>