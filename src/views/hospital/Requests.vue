<template>
  <div>
    <div class="mb-6 flex justify-between items-center">
      <div>
        <h2 class="text-2xl font-bold text-gray-800">Blood Requests</h2>
        <p class="text-gray-500">Manage your blood requests</p>
      </div>
      <button @click="openModal = true" class="btn-primary">
        <PlusIcon class="h-5 w-5 mr-1" /> New Request
      </button>
    </div>

    <div v-if="hospitalStore.loading" class="text-center py-8">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"
      ></div>
    </div>

    <div
      v-else-if="hospitalStore.error"
      class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
    >
      {{ hospitalStore.error }}
    </div>

    <div v-else class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                ID
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Blood Group
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Units
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Urgency
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Date
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="req in hospitalStore.requests"
              :key="req.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-6 py-4 whitespace-nowrap">{{ req.id }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ req.blood_group }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                {{ req.units_needed }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="urgencyClass(req.urgency)">{{
                  req.urgency
                }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="statusClass(req.status)">{{ req.status }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(req.created_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex space-x-2">
                  <router-link
                    :to="`/hospital/requests/${req.id}/matches`"
                    class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Matches
                  </router-link>
                  <button
                    v-if="req.status === 'pending'"
                    @click="markAsFulfilled(req.id)"
                    class="text-green-600 hover:text-green-800 text-sm font-medium"
                  >
                    Fulfill
                  </button>
                  <button
                    v-if="req.status === 'pending'"
                    @click="cancelRequest(req.id)"
                    class="text-red-600 hover:text-red-800 text-sm font-medium"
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

    <NewRequestModal
      :open="openModal"
      @close="openModal = false"
      @submit="handleNewRequest"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useHospitalStore } from "../../stores/hospital";
import NewRequestModal from "../../components/hospital/NewRequestModal.vue";
import { PlusIcon } from "@heroicons/vue/24/outline";

const hospitalStore = useHospitalStore();
const openModal = ref(false);

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Urgency badges – inline Tailwind classes
const urgencyClass = (urgency) => {
  const base = "px-2 py-0.5 inline-flex text-xs font-semibold rounded-full";
  if (urgency === "emergency") return `${base} bg-red-100 text-red-800`;
  if (urgency === "urgent") return `${base} bg-orange-100 text-orange-800`;
  return `${base} bg-blue-100 text-blue-800`; // normal
};

// Status badges – inline Tailwind classes
const statusClass = (status) => {
  const base = "px-2 py-0.5 inline-flex text-xs font-semibold rounded-full";
  if (status === "fulfilled") return `${base} bg-green-100 text-green-800`;
  if (status === "cancelled") return `${base} bg-gray-100 text-gray-800`;
  return `${base} bg-yellow-100 text-yellow-800`; // pending
};

const handleNewRequest = async (requestData) => {
  await hospitalStore.createRequest(requestData);
  openModal.value = false;
};

const markAsFulfilled = async (id) => {
  if (confirm("Mark this request as fulfilled?")) {
    await hospitalStore.updateRequestStatus(id, "fulfilled");
  }
};

const cancelRequest = async (id) => {
  if (confirm("Cancel this request?")) {
    await hospitalStore.updateRequestStatus(id, "cancelled");
  }
};

onMounted(() => {
  hospitalStore.fetchRequests();
});
</script>
