<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Donor Dashboard</h2>
      <p class="text-gray-500">Welcome back, {{ donorStore.profile?.name || 'Donor' }}</p>
    </div>

    <div v-if="donorStore.loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
    </div>

    <div v-else>
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="stat-card">
          <div class="bg-primary-100 rounded-full p-3">
            <svg class="h-6 w-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Blood Group</p>
            <p class="text-2xl font-bold">{{ donorStore.profile?.blood_group || 'N/A' }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="bg-green-100 rounded-full p-3">
            <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Last Donation</p>
            <p class="text-2xl font-bold">{{ donorStore.profile?.last_donation_date ? formatDate(donorStore.profile.last_donation_date) : 'Never' }}</p>
            <p v-if="eligibility" class="text-xs" :class="eligibility.eligible ? 'text-green-600' : 'text-red-600'">
              {{ eligibility.reason }}
            </p>
          </div>
        </div>

        <div class="stat-card">
          <div class="bg-blue-100 rounded-full p-3">
            <svg class="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Donations</p>
            <p class="text-2xl font-bold">{{ donorStore.history?.length || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="bg-yellow-100 rounded-full p-3">
            <svg class="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Eligibility Score</p>
            <p class="text-2xl font-bold">{{ donorStore.profile?.health_score || 0 }}%</p>
            <p class="text-xs text-gray-500">Credits: {{ donorStore.profile?.credits || 0 }}</p>
          </div>
        </div>
      </div>

      <!-- Placeholder for Nearby Requests -->
      <div class="mt-8 card p-6">
        <h3 class="text-lg font-semibold mb-4">Nearby Blood Requests</h3>
        <p class="text-gray-500">This feature is coming soon.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useDonorStore } from '../../stores/donor';

const donorStore = useDonorStore();
const eligibility = computed(() => donorStore.eligibility);

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

onMounted(() => {
  donorStore.fetchProfile();
  donorStore.fetchHistory();
  donorStore.checkEligibility();
});
</script>