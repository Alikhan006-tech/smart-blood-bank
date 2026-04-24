<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Hospital Dashboard</h2>
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      {{ error }}
    </div>
    <div v-else>
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white rounded-lg shadow p-4">
          <h3 class="text-sm font-medium text-gray-500">Total Requests</h3>
          <p class="text-2xl font-bold">{{ totalRequests }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <h3 class="text-sm font-medium text-gray-500">Pending</h3>
          <p class="text-2xl font-bold text-yellow-600">{{ pendingRequests }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <h3 class="text-sm font-medium text-gray-500">Fulfilled</h3>
          <p class="text-2xl font-bold text-green-600">{{ fulfilledRequests }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <h3 class="text-sm font-medium text-gray-500">Blood Units Available</h3>
          <p class="text-2xl font-bold text-blue-600">{{ totalUnits }}</p>
        </div>
      </div>

      <!-- Inventory Summary -->
      <div class="mt-8 bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-4">Current Inventory</h3>
        <table class="min-w-full">
          <thead>
            <tr class="border-b">
              <th class="text-left py-2">Blood Group</th>
              <th class="text-left py-2">Units</th>
              <th class="text-left py-2">Last Updated</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in hospitalStore.inventory" :key="item.blood_group" class="border-b">
              <td class="py-2">{{ item.blood_group }}</td>
              <td class="py-2">{{ item.units }}</td>
              <td class="py-2">{{ formatDate(item.last_updated) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Recent Requests -->
      <div class="mt-8 bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-4">Recent Requests</h3>
        <div v-if="hospitalStore.requests.length === 0" class="text-gray-500">
          No requests yet.
        </div>
        <div v-else>
          <table class="min-w-full">
            <thead>
              <tr class="border-b">
                <th class="text-left py-2">ID</th>
                <th class="text-left py-2">Blood Group</th>
                <th class="text-left py-2">Units</th>
                <th class="text-left py-2">Urgency</th>
                <th class="text-left py-2">Status</th>
                <th class="text-left py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="req in hospitalStore.requests.slice(0, 5)" :key="req.id" class="border-b">
                <td class="py-2">{{ req.id }}</td>
                <td class="py-2">{{ req.blood_group }}</td>
                <td class="py-2">{{ req.units_needed }}</td>
                <td class="py-2">
                  <span :class="urgencyClass(req.urgency)">{{ req.urgency }}</span>
                </td>
                <td class="py-2">
                  <span :class="statusClass(req.status)">{{ req.status }}</span>
                </td>
                <td class="py-2">{{ formatDate(req.created_at) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-if="hospitalStore.requests.length > 5" class="mt-4 text-right">
            <router-link to="/hospital/requests" class="text-blue-600 hover:underline">View all →</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useHospitalStore } from '../../stores/hospital';

const hospitalStore = useHospitalStore();

const loading = computed(() => hospitalStore.loading);
const error = computed(() => hospitalStore.error);

// Stats
const totalRequests = computed(() => hospitalStore.requests.length);
const pendingRequests = computed(() => hospitalStore.requests.filter(r => r.status === 'pending').length);
const fulfilledRequests = computed(() => hospitalStore.requests.filter(r => r.status === 'fulfilled').length);
const totalUnits = computed(() => hospitalStore.inventory.reduce((sum, item) => sum + item.units, 0));

// Helper functions
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const urgencyClass = (urgency) => {
  const base = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
  if (urgency === 'emergency') return `${base} bg-red-100 text-red-800`;
  if (urgency === 'urgent') return `${base} bg-orange-100 text-orange-800`;
  return `${base} bg-green-100 text-green-800`;
};

const statusClass = (status) => {
  const base = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
  if (status === 'fulfilled') return `${base} bg-green-100 text-green-800`;
  return `${base} bg-yellow-100 text-yellow-800`;
};

// Fetch data on mount
onMounted(() => {
  hospitalStore.fetchProfile();
  hospitalStore.fetchInventory();
  hospitalStore.fetchRequests();
});
</script>