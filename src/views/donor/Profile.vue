<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Donor Profile</h2>
    <div v-if="loading" class="text-center py-4">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
      {{ error }}
    </div>
    <div v-else class="bg-white rounded-lg shadow p-6 max-w-lg">
      <form @submit.prevent="handleSubmit">
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              v-model="form.name"
              type="text"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Email</label>
            <input
              v-model="form.email"
              type="email"
              disabled
              class="mt-1 block w-full bg-gray-100 border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Blood Group</label>
            <select
              v-model="form.blood_group"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            >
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
            <label class="block text-sm font-medium text-gray-700">City</label>
            <input
              v-model="form.city"
              type="text"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Phone</label>
            <input
              v-model="form.phone"
              type="tel"
              required
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Date of Birth</label>
            <input
              v-model="form.date_of_birth"
              type="date"
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Weight (kg)</label>
            <input
              v-model.number="form.weight"
              type="number"
              step="0.1"
              class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        <div class="mt-6 flex space-x-3">
          <button
            type="submit"
            :disabled="saving"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
          <button
            type="button"
            @click="resetForm"
            class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
        <div v-if="saveSuccess" class="mt-4 text-green-600">Profile updated successfully!</div>
        <div v-if="saveError" class="mt-4 text-red-600">{{ saveError }}</div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useDonorStore } from '../../stores/donor';

const donorStore = useDonorStore();

const loading = ref(false);
const error = ref(null);
const saving = ref(false);
const saveSuccess = ref(false);
const saveError = ref(null);

const form = reactive({
  name: '',
  email: '',
  blood_group: '',
  city: '',
  phone: '',
  date_of_birth: '',
  weight: null
});

const original = ref({});

// Helper: convert ISO date to YYYY-MM-DD for input
const formatDateForInput = (isoString) => {
  if (!isoString) return '';
  // If it's already YYYY-MM-DD, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoString)) return isoString;
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const loadProfile = async () => {
  loading.value = true;
  error.value = null;
  try {
    await donorStore.fetchProfile();
    const profile = donorStore.profile;
    if (profile) {
      // Copy all fields
      Object.assign(form, profile);
      // Format date for input
      form.date_of_birth = formatDateForInput(profile.date_of_birth);
      original.value = { ...form };
    }
  } catch (err) {
    error.value = 'Failed to load profile.';
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  saving.value = true;
  saveSuccess.value = false;
  saveError.value = null;
  try {
    // Only send changed fields
    const changed = {};
    for (const key in form) {
      if (form[key] !== original.value[key]) {
        changed[key] = form[key];
      }
    }
    if (Object.keys(changed).length === 0) {
      saveSuccess.value = true;
      setTimeout(() => (saveSuccess.value = false), 3000);
      return;
    }
    await donorStore.updateProfile(changed);
    // Update original after save
    original.value = { ...form };
    saveSuccess.value = true;
    setTimeout(() => (saveSuccess.value = false), 3000);
  } catch (err) {
    saveError.value = donorStore.error || 'Update failed.';
  } finally {
    saving.value = false;
  }
};

const resetForm = () => {
  Object.assign(form, original.value);
};

onMounted(loadProfile);
</script>