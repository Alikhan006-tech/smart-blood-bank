<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Reports & Analytics</h2>
      <p class="text-gray-500">System statistics overview</p>
    </div>

    <div v-if="adminStore.loading" class="text-center py-8">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"
      ></div>
    </div>

    <div
      v-else-if="adminStore.error"
      class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
    >
      {{ adminStore.error }}
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="card p-6">
        <h3 class="text-lg font-semibold mb-4">Request Statistics</h3>
        <div class="space-y-2">
          <div class="flex justify-between">
            <span class="text-gray-600">Total Requests</span
            ><span class="font-bold">{{ stats.totalRequests || 0 }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Pending</span
            ><span class="font-bold text-yellow-600">{{
              stats.pendingRequests || 0
            }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Fulfilled</span
            ><span class="font-bold text-green-600">{{
              stats.fulfilledRequests || 0
            }}</span>
          </div>
        </div>
      </div>
      <div class="card p-6">
        <h3 class="text-lg font-semibold mb-4">Blood Inventory</h3>
        <div class="space-y-2">
          <div class="flex justify-between">
            <span class="text-gray-600">Total Blood Units</span
            ><span class="font-bold text-red-600">{{
              stats.totalBloodUnits || 0
            }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Total Donors</span
            ><span class="font-bold">{{ stats.totalDonors || 0 }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-600">Total Hospitals</span
            ><span class="font-bold">{{ stats.totalHospitals || 0 }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from "vue";
import { useAdminStore } from "../../stores/admin";

const adminStore = useAdminStore();
const stats = computed(() => adminStore.stats || {});

onMounted(() => {
  adminStore.fetchStats();
});
</script>
