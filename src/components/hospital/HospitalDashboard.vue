<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Hospital Dashboard</h2>
      <p class="text-gray-500">Manage your blood bank operations</p>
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

    <div v-else>
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="stat-card">
          <div class="bg-blue-100 rounded-full p-3">
            <svg
              class="h-6 w-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Requests</p>
            <p class="text-2xl font-bold">{{ totalRequests }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="bg-yellow-100 rounded-full p-3">
            <svg
              class="h-6 w-6 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Pending</p>
            <p class="text-2xl font-bold text-yellow-600">
              {{ pendingRequests }}
            </p>
          </div>
        </div>

        <div class="stat-card">
          <div class="bg-green-100 rounded-full p-3">
            <svg
              class="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Fulfilled</p>
            <p class="text-2xl font-bold text-green-600">
              {{ fulfilledRequests }}
            </p>
          </div>
        </div>

        <div class="stat-card">
          <div class="bg-red-100 rounded-full p-3">
            <svg
              class="h-6 w-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Blood Units Available</p>
            <p class="text-2xl font-bold text-blue-600">{{ totalUnits }}</p>
          </div>
        </div>
      </div>
      <!-- Record Donation Button -->
      <div class="mt-6 flex justify-end">
        <button @click="openDonationModal = true" class="btn-primary">
          <svg
            class="h-5 w-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          Record Donation
        </button>
      </div>

      <!-- Donation Modal -->
      <div
        v-if="openDonationModal"
        class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center"
      >
        <div
          class="relative bg-white rounded-xl shadow-soft max-w-md w-full mx-4 p-6"
        >
          <h3 class="text-lg font-semibold mb-4">Record Donation</h3>
          <form @submit.prevent="handleRecordDonation">
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700"
                  >Donor User ID</label
                >
                <input
                  type="number"
                  v-model.number="donationForm.donor_id"
                  required
                  class="input-field"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700"
                  >Donation Date</label
                >
                <input
                  type="date"
                  v-model="donationForm.donation_date"
                  required
                  class="input-field"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700"
                  >Units Donated</label
                >
                <input
                  type="number"
                  v-model.number="donationForm.units_donated"
                  min="1"
                  required
                  class="input-field"
                />
              </div>
            </div>
            <div class="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                @click="closeDonationModal"
                class="btn-outline"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="donationSubmitting"
                class="btn-primary"
              >
                {{ donationSubmitting ? "Recording..." : "Record" }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Inventory Table -->
      <div class="mt-8 card overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-100">
          <h3 class="text-lg font-semibold">Current Inventory</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Blood Group
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Units
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Last Updated
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="item in hospitalStore.inventory"
                :key="item.blood_group"
                class="hover:bg-gray-50 transition-colors"
              >
                <td class="px-6 py-4 whitespace-nowrap font-medium">
                  {{ item.blood_group }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">{{ item.units }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(item.last_updated) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recent Requests -->
      <div class="mt-8 card overflow-hidden">
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center"
        >
          <h3 class="text-lg font-semibold">Recent Requests</h3>
          <router-link
            to="/hospital/requests"
            class="text-sm text-primary-600 hover:text-primary-800"
            >View All</router-link
          >
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  ID
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Blood Group
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Units
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Urgency
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="req in hospitalStore.requests.slice(0, 5)"
                :key="req.id"
                class="hover:bg-gray-50 transition-colors"
              >
                <td class="px-6 py-4 whitespace-nowrap">{{ req.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  {{ req.blood_group }}
                </td>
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
              </tr>
              <tr v-if="hospitalStore.requests.length === 0">
                <td colspan="5" class="px-6 py-8 text-center text-gray-500">
                  No requests yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useHospitalStore } from "../../stores/hospital";

const hospitalStore = useHospitalStore();

// ---------- Stats ----------
const totalRequests = computed(() => hospitalStore.requests.length);
const pendingRequests = computed(
  () => hospitalStore.requests.filter((r) => r.status === "pending").length,
);
const fulfilledRequests = computed(
  () => hospitalStore.requests.filter((r) => r.status === "fulfilled").length,
);
const totalUnits = computed(() =>
  hospitalStore.inventory.reduce((sum, item) => sum + item.units, 0),
);

// ---------- Helpers ----------
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const urgencyClass = (urgency) => {
  const base = "px-2 py-0.5 inline-flex text-xs font-semibold rounded-full";
  if (urgency === "emergency") return `${base} bg-red-100 text-red-800`;
  if (urgency === "urgent") return `${base} bg-orange-100 text-orange-800`;
  return `${base} bg-blue-100 text-blue-800`;
};

const statusClass = (status) => {
  const base = "px-2 py-0.5 inline-flex text-xs font-semibold rounded-full";
  if (status === "fulfilled") return `${base} bg-green-100 text-green-800`;
  if (status === "cancelled") return `${base} bg-gray-100 text-gray-800`;
  return `${base} bg-yellow-100 text-yellow-800`; // pending
};

// ---------- Donation Modal ----------
const openDonationModal = ref(false);
const donationSubmitting = ref(false);
const donationForm = ref({
  donor_id: null,
  donation_date: new Date().toISOString().split("T")[0],
  units_donated: 1,
});

const closeDonationModal = () => {
  openDonationModal.value = false;
  donationForm.value = {
    donor_id: null,
    donation_date: new Date().toISOString().split("T")[0],
    units_donated: 1,
  };
};

const handleRecordDonation = async () => {
  if (
    !donationForm.value.donor_id ||
    !donationForm.value.donation_date ||
    donationForm.value.units_donated < 1
  ) {
    alert("Please fill all fields.");
    return;
  }
  donationSubmitting.value = true;
  try {
    await hospitalStore.recordDonation(donationForm.value);
    alert("Donation recorded successfully!");
    closeDonationModal();
    // Refresh inventory and requests to reflect changes
    await hospitalStore.fetchInventory();
    await hospitalStore.fetchRequests();
  } catch (error) {
    alert("Failed to record donation. Check console for details.");
    console.error(error);
  } finally {
    donationSubmitting.value = false;
  }
};

// ---------- Fetch data on mount ----------
onMounted(() => {
  hospitalStore.fetchProfile();
  hospitalStore.fetchInventory();
  hospitalStore.fetchRequests();
});
</script>