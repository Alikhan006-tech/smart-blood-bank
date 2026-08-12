<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">
        Eligible Donors for Request {{ $route.params.id }}
      </h2>
      <p class="text-gray-500">Contact eligible donors</p>
    </div>

    <div v-if="loading" class="text-center py-8">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"
      ></div>
    </div>

    <div
      v-else-if="error"
      class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
    >
      {{ error }}
    </div>

    <div v-else class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Donor Name
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Blood Group
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                City
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Last Donation
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Eligibility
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
              v-for="donor in matches"
              :key="donor.user_id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-6 py-4 whitespace-nowrap">{{ donor.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                {{ donor.blood_group }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">{{ donor.city }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                {{
                  donor.last_donation_date
                    ? formatDate(donor.last_donation_date)
                    : "Never"
                }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="
                    donor.is_eligible
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  "
                  class="px-2 py-0.5 inline-flex text-xs font-semibold rounded-full"
                >
                  {{ donor.is_eligible ? "Eligible" : "Not eligible" }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <button
                  @click="contactDonor(donor)"
                  class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Contact
                </button>
              </td>
            </tr>
            <tr v-if="matches.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                No eligible donors found for this request.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useRequestStore } from "../../stores/request";

const route = useRoute();
const requestStore = useRequestStore();

const loading = ref(false);
const error = ref(null);
const matches = ref([]);

const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const contactDonor = (donor) => {
  alert(`Contact ${donor.name} at phone number: ${donor.phone}`);
};

onMounted(async () => {
  const requestId = route.params.id;
  loading.value = true;
  error.value = null;
  try {
    await requestStore.fetchMatches(requestId);
    matches.value = requestStore.matches;
  } catch (err) {
    error.value = "Failed to load matches.";
  } finally {
    loading.value = false;
  }
});
</script>
