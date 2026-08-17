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
      <!-- Stats Cards (unchanged) -->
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

      <!-- Request Blood Section -->
      <div class="mt-8 card p-6">
        <div class="flex justify-between items-center">
          <h3 class="text-lg font-semibold text-gray-800">Request Blood (as a Patient)</h3>
          <button @click="openRequestModal = true" class="btn-primary">
            <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
            </svg>
            Request Blood
          </button>
        </div>
        <p class="text-gray-500 text-sm mt-1">If you need blood, create a request and eligible donors will be notified.</p>
      </div>

      <!-- My Blood Requests -->
      <div class="mt-8 card p-6">
        <h3 class="text-lg font-semibold mb-4">My Blood Requests</h3>
        <div v-if="requestStore.loading" class="text-center py-4">Loading...</div>
        <div v-else-if="requestStore.myRequests.length === 0" class="text-gray-500">
          You have not created any requests yet.
        </div>
        <div v-else>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Blood Group</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Units</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Urgency</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="req in requestStore.myRequests" :key="req.id" class="hover:bg-gray-50">
                  <td class="px-4 py-2">{{ req.id }}</td>
                  <td class="px-4 py-2">{{ req.blood_group }}</td>
                  <td class="px-4 py-2">{{ req.units_needed }}</td>
                  <td class="px-4 py-2">
                    <span :class="urgencyClass(req.urgency)">{{ req.urgency }}</span>
                  </td>
                  <td class="px-4 py-2">
                    <span :class="statusClass(req.status)">{{ req.status }}</span>
                  </td>
                  <td class="px-4 py-2">{{ formatDate(req.created_at) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Donor Request Modal -->
    <div v-if="openRequestModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
      <div class="relative bg-white rounded-xl shadow-soft max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-semibold mb-4">Request Blood</h3>
        <form @submit.prevent="handleDonorRequest">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Blood Group</label>
              <select v-model="requestForm.blood_group" required class="input-field">
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Units Needed</label>
              <input type="number" v-model.number="requestForm.units_needed" min="1" required class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Urgency</label>
              <select v-model="requestForm.urgency" required class="input-field">
                <option value="normal">Normal</option>
                <option value="urgent">Urgent</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Patient Name</label>
              <input type="text" v-model="requestForm.patient_name" class="input-field" placeholder="Self or patient name" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Notes</label>
              <textarea v-model="requestForm.notes" rows="2" class="input-field"></textarea>
            </div>
          </div>
          <div class="mt-6 flex justify-end space-x-3">
            <button type="button" @click="closeDonorRequestModal" class="btn-outline">Cancel</button>
            <button type="submit" :disabled="requestSubmitting" class="btn-primary">
              {{ requestSubmitting ? 'Submitting...' : 'Submit Request' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useDonorStore } from '../../stores/donor';
import { useRequestStore } from '../../stores/request';

const donorStore = useDonorStore();
const requestStore = useRequestStore();

const eligibility = computed(() => donorStore.eligibility);
const openRequestModal = ref(false);
const requestSubmitting = ref(false);

const requestForm = ref({
  blood_group: '',
  units_needed: 1,
  urgency: 'normal',
  patient_name: '',
  notes: ''
});

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const urgencyClass = (urgency) => {
  const base = 'px-2 py-0.5 inline-flex text-xs font-semibold rounded-full';
  if (urgency === 'emergency') return `${base} bg-red-100 text-red-800`;
  if (urgency === 'urgent') return `${base} bg-orange-100 text-orange-800`;
  return `${base} bg-blue-100 text-blue-800`;
};

const statusClass = (status) => {
  const base = 'px-2 py-0.5 inline-flex text-xs font-semibold rounded-full';
  if (status === 'fulfilled') return `${base} bg-green-100 text-green-800`;
  if (status === 'cancelled') return `${base} bg-gray-100 text-gray-800`;
  return `${base} bg-yellow-100 text-yellow-800`;
};

const closeDonorRequestModal = () => {
  openRequestModal.value = false;
  requestForm.value = { blood_group: '', units_needed: 1, urgency: 'normal', patient_name: '', notes: '' };
};

const handleDonorRequest = async () => {
  if (!requestForm.value.blood_group || requestForm.value.units_needed < 1) {
    alert('Please fill all required fields.');
    return;
  }
  requestSubmitting.value = true;
  try {
    await requestStore.createDonorRequest(requestForm.value);
    alert('Blood request submitted successfully! Eligible donors will be notified.');
    closeDonorRequestModal();
    // Refresh the list
    await requestStore.fetchMyRequests();
  } catch (error) {
    alert('Failed to submit request. Please try again.');
    console.error(error);
  } finally {
    requestSubmitting.value = false;
  }
};

onMounted(() => {
  donorStore.fetchProfile();
  donorStore.fetchHistory();
  donorStore.checkEligibility();
  requestStore.fetchMyRequests();
});
</script>