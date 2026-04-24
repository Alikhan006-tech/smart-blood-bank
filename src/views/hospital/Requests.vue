<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Blood Requests</h2>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      {{ error }}
    </div>

    <div v-else>
      <!-- New Request Button -->
      <button
        @click="openModal = true"
        class="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
      >
        <PlusIcon class="h-5 w-5 mr-1" /> New Request
      </button>

      <!-- Requests Table -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blood Group</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Units</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Urgency</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="req in hospitalStore.requests" :key="req.id">
              <td class="px-6 py-4 whitespace-nowrap">{{ req.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ req.blood_group }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ req.units_needed }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="urgencyClass(req.urgency)">{{ req.urgency }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="statusClass(req.status)">{{ req.status }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">{{ formatDate(req.created_at) }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex space-x-2">
                  <router-link
                    :to="`/hospital/requests/${req.id}/matches`"
                    class="text-blue-600 hover:text-blue-900 text-sm font-medium"
                  >
                    View Matches
                  </router-link>
                  <button
                    v-if="req.status === 'pending'"
                    @click="markAsFulfilled(req.id)"
                    class="text-green-600 hover:text-green-900 text-sm font-medium"
                  >
                    Mark Fulfilled
                  </button>
                  <button
                    v-if="req.status === 'pending'"
                    @click="cancelRequest(req.id)"
                    class="text-red-600 hover:text-red-900 text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="hospitalStore.requests.length === 0">
              <td colspan="7" class="px-6 py-8 text-center text-gray-500">
                No requests yet. Click "New Request" to create one.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- New Request Modal -->
    <NewRequestModal
      :open="openModal"
      @close="openModal = false"
      @submit="handleNewRequest"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useHospitalStore } from '../../stores/hospital';
import NewRequestModal from '../../components/hospital/NewRequestModal.vue';
import { PlusIcon } from '@heroicons/vue/24/outline';

const hospitalStore = useHospitalStore();

const loading = computed(() => hospitalStore.loading);
const error = computed(() => hospitalStore.error);
const openModal = ref(false);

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
  if (status === 'cancelled') return `${base} bg-gray-100 text-gray-800`;
  return `${base} bg-yellow-100 text-yellow-800`; // pending
};

// Actions
const handleNewRequest = async (requestData) => {
  try {
    await hospitalStore.createRequest(requestData);
    openModal.value = false;
  } catch (err) {
    // Error is handled in store, but we might show a notification
  }
};

const markAsFulfilled = async (id) => {
  if (confirm('Mark this request as fulfilled?')) {
    await hospitalStore.updateRequestStatus(id, 'fulfilled');
  }
};

const cancelRequest = async (id) => {
  if (confirm('Cancel this request?')) {
    await hospitalStore.updateRequestStatus(id, 'cancelled');
  }
};

// Load requests on mount
onMounted(() => {
  hospitalStore.fetchRequests();
});
</script>