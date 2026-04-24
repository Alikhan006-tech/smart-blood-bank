<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Blood Inventory</h2>
    
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
      {{ error }}
    </div>

    <!-- Inventory Table -->
    <div v-else class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Blood Group</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Units Available</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="item in hospitalStore.inventory" :key="item.blood_group">
            <td class="px-6 py-4 whitespace-nowrap font-medium">{{ item.blood_group }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ item.units }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ formatDate(item.last_updated) }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex space-x-2">
                <button
                  @click="openAddModal(item.blood_group)"
                  class="text-green-600 hover:text-green-900 font-medium"
                >
                  + Add
                </button>
                <button
                  @click="openRemoveModal(item.blood_group)"
                  class="text-red-600 hover:text-red-900 font-medium"
                  :disabled="item.units === 0"
                  :class="{ 'opacity-50 cursor-not-allowed': item.units === 0 }"
                >
                  - Remove
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Remove Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        <h3 class="text-lg font-semibold mb-4">{{ modalAction === 'add' ? 'Add Units' : 'Remove Units' }} for {{ selectedBloodGroup }}</h3>
        <form @submit.prevent="handleModalSubmit">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Number of Units</label>
            <input
              type="number"
              v-model.number="modalUnits"
              min="1"
              :max="modalAction === 'remove' ? maxRemovable : undefined"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            <p v-if="modalAction === 'remove'" class="text-sm text-gray-500 mt-1">Maximum: {{ maxRemovable }} units</p>
          </div>
          <div class="flex justify-end space-x-3">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="modalSubmitting"
              class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {{ modalSubmitting ? 'Updating...' : 'Confirm' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useHospitalStore } from '../../stores/hospital';

const hospitalStore = useHospitalStore();

// Local state
const loading = ref(false);
const error = ref(null);
const showModal = ref(false);
const modalAction = ref('add'); // 'add' or 'remove'
const selectedBloodGroup = ref('');
const modalUnits = ref(1);
const modalSubmitting = ref(false);

// Computed
const maxRemovable = computed(() => {
  const item = hospitalStore.inventory.find(i => i.blood_group === selectedBloodGroup.value);
  return item ? item.units : 0;
});

// Methods
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

const openAddModal = (bloodGroup) => {
  modalAction.value = 'add';
  selectedBloodGroup.value = bloodGroup;
  modalUnits.value = 1;
  showModal.value = true;
};

const openRemoveModal = (bloodGroup) => {
  modalAction.value = 'remove';
  selectedBloodGroup.value = bloodGroup;
  modalUnits.value = 1;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  modalUnits.value = 1;
};

const handleModalSubmit = async () => {
  if (modalUnits.value < 1) return;
  if (modalAction.value === 'remove' && modalUnits.value > maxRemovable.value) {
    alert(`Cannot remove more than ${maxRemovable.value} units.`);
    return;
  }

  modalSubmitting.value = true;
  try {
    const unitsChange = modalAction.value === 'add' ? modalUnits.value : -modalUnits.value;
    await hospitalStore.updateInventory({
      blood_group: selectedBloodGroup.value,
      units: unitsChange
    });
    closeModal();
  } catch (err) {
    alert('Failed to update inventory. Please try again.');
  } finally {
    modalSubmitting.value = false;
  }
};

// Load inventory on mount
onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    await hospitalStore.fetchInventory();
  } catch (err) {
    error.value = 'Failed to load inventory.';
  } finally {
    loading.value = false;
  }
});
</script>