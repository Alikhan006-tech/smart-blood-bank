<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Donor Dashboard</h2>
    <div v-if="donorStore.loading" class="text-center py-4">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
    <div v-else>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Your Blood Group</h3>
          <p class="text-3xl text-red-600">{{ donorStore.profile?.blood_group || 'N/A' }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Last Donation</h3>
          <p class="text-gray-600">{{ donorStore.profile?.last_donation_date || 'Never' }}</p>
          <p v-if="eligibility" class="text-sm" :class="eligibility.eligible ? 'text-green-600' : 'text-red-600'">
            {{ eligibility.reason }}
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Total Donations</h3>
          <p class="text-3xl text-blue-600">{{ donorStore.history?.length || 0 }}</p>
        </div>
        <div class="bg-white rounded-lg shadow p-6">
          <h3 class="text-lg font-semibold mb-2">Eligibility Score</h3>
          <p class="text-3xl text-green-600">{{ donorStore.profile?.health_score || 0 }}%</p>
          <p class="text-sm text-gray-500">Credits: {{ donorStore.profile?.credits || 0 }}</p>
        </div>
      </div>
      <!-- Nearby requests (we'll implement later with real API) -->
      <div class="mt-8">
        <h3 class="text-xl font-semibold mb-4">Nearby Blood Requests</h3>
        <div class="bg-white rounded-lg shadow p-4 text-gray-500">
          This feature is coming soon.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useDonorStore } from '../../stores/donor';

const donorStore = useDonorStore();
const eligibility = computed(() => donorStore.eligibility);

onMounted(() => {
  donorStore.fetchProfile();
  donorStore.fetchHistory();
  donorStore.checkEligibility();
});
</script>