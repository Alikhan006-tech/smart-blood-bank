<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Admin Dashboard</h2>
    <div v-if="loading" class="text-center py-8">Loading...</div>
    <div v-else-if="error" class="bg-red-100 text-red-700 p-4 rounded">{{ error }}</div>
    <div v-else>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Total Users</h3>
          <p class="text-3xl text-blue-600">{{ stats.totalUsers || 0 }}</p>
          <p class="text-sm text-gray-500">Donors: {{ stats.totalDonors }} | Hospitals: {{ stats.totalHospitals }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Blood Requests</h3>
          <p class="text-3xl text-yellow-600">{{ stats.totalRequests || 0 }}</p>
          <p class="text-sm text-gray-500">Pending: {{ stats.pendingRequests }} | Fulfilled: {{ stats.fulfilledRequests }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Total Blood Units</h3>
          <p class="text-3xl text-red-600">{{ stats.totalBloodUnits || 0 }}</p>
        </div>
      </div>
      <div class="mt-8 bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-4">Recent Activity</h3>
        <div class="divide-y">
          <div class="p-2">Welcome to admin panel.</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue';
import { useAdminStore } from '../../stores/admin';

const adminStore = useAdminStore();
const loading = computed(() => adminStore.loading);
const error = computed(() => adminStore.error);
const stats = computed(() => adminStore.stats || {});

onMounted(() => {
  adminStore.fetchStats();
});
</script>