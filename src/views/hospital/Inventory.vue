<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Blood Inventory</h2>
      <p class="text-gray-500">Manage your blood stock</p>
    </div>

    <div v-if="hospitalStore.loading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary-600 border-t-transparent"></div>
    </div>

    <div v-else-if="hospitalStore.error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
      {{ hospitalStore.error }}
    </div>

    <div v-else class="card overflow-hidden">
      <div class="overflow-x-auto">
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
            <tr v-for="item in hospitalStore.inventory" :key="item.blood_group" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap font-medium">{{ item.blood_group }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ item.units }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(item.last_updated) }}</td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex space-x-2">
                  <button @click="openAddModal(item.blood_group)" class="text-green-600 hover:text-green-900 font-medium text-sm">
                    + Add
                  </button>
                  <button @click="openRemoveModal(item.blood_group)" class="text-red-600 hover:text-red-900 font-medium text-sm" :disabled="item.units === 0" :class="{ 'opacity-50 cursor-not-allowed': item.units === 0 }">
                    − Remove
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Remove Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
      <div class="relative bg-white rounded-xl shadow-soft max-w-md w-full mx-4 p-6">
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
              class="input-field"
            />
            <p v-if="modalAction === 'remove'" class="text-sm text-gray-500 mt-1">Maximum: {{ maxRemovable }} units</p>
          </div>
          <div class="flex justify-end space-x-3">
            <button type="button" @click="closeModal" class="btn-outline">Cancel</button>
            <button type="submit" :disabled="modalSubmitting" class="btn-primary">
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

// Modal state
const showModal = ref(false);
const modalAction = ref('add'); // 'add' or 'remove'
const selectedBloodGroup = ref('');
const modalUnits = ref(1);
const modalSubmitting = ref(false);

const maxRemovable = computed(() => {
  const item = hospitalStore.inventory.find(i => i.blood_group === selectedBloodGroup.value);
  return item ? item.units : 0;
});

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

onMounted(() => {
  hospitalStore.fetchInventory();
});
</script>