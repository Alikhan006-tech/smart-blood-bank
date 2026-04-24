<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Donation History</h2>
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      {{ error }}
    </div>
    <div v-else-if="donorStore.history.length === 0" class="bg-white rounded-lg shadow p-8 text-center text-gray-500">
      <p class="text-lg">No donations yet.</p>
      <p class="text-sm mt-2">When you donate, your history will appear here.</p>
    </div>
    <div v-else class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hospital</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Units Donated</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="donation in donorStore.history" :key="donation.id">
            <td class="px-6 py-4 whitespace-nowrap">{{ formatDate(donation.donation_date) }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donation.hospital_name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donation.city }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donation.units_donated }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                Completed
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useDonorStore } from '../../stores/donor';

const donorStore = useDonorStore();

const loading = computed(() => donorStore.loading);
const error = computed(() => donorStore.error);

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

onMounted(() => {
  donorStore.fetchHistory();
});
</script>