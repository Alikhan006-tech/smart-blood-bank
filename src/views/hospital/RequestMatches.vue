<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Eligible Donors for Request #{{ requestId }}</h2>
    
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      {{ error }}
    </div>

    <!-- No Donors -->
    <div v-else-if="hospitalStore.matches.length === 0" class="bg-white rounded-lg shadow p-8 text-center text-gray-500">
      <p class="text-lg">No eligible donors found.</p>
      <p class="text-sm mt-2">Try expanding the search area or waiting for new donors.</p>
    </div>

    <!-- Donors Table -->
    <div v-else class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Donor Name</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blood Group</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">City</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Donation</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Health Score</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Credits</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="donor in hospitalStore.matches" :key="donor.user_id">
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.blood_group }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.city }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.phone }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.last_donation_date || 'Never' }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.health_score }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ donor.credits || 0 }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <button @click="contactDonor(donor)" class="text-blue-600 hover:text-blue-900 text-sm font-medium">
                Contact
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useHospitalStore } from '../../stores/hospital';

const route = useRoute();
const hospitalStore = useHospitalStore();

const requestId = route.params.id;
const loading = computed(() => hospitalStore.loading);
const error = computed(() => hospitalStore.error);

const contactDonor = (donor) => {
  // This could open a modal or mailto link. For now, alert.
  alert(`Contact ${donor.name} at ${donor.phone}`);
};

onMounted(() => {
  hospitalStore.fetchMatches(requestId);
});
</script>