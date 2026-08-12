<template>
  <div>
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Hospital Profile</h2>
      <p class="text-gray-500">Manage your institution details</p>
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

    <div v-else class="card p-6 max-w-3xl">
      <form @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700"
              >Hospital Name</label
            >
            <input
              v-model="form.name"
              type="text"
              required
              class="input-field"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Email</label>
            <input
              v-model="form.email"
              type="email"
              disabled
              class="input-field bg-gray-50"
            />
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700"
              >Address</label
            >
            <textarea
              v-model="form.address"
              rows="2"
              class="input-field"
            ></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">City</label>
            <input
              v-model="form.city"
              type="text"
              required
              class="input-field"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Phone</label>
            <input
              v-model="form.phone"
              type="tel"
              required
              class="input-field"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700"
              >Registration Number</label
            >
            <input
              v-model="form.registration_number"
              type="text"
              class="input-field"
            />
          </div>
        </div>

        <div
          v-if="saveSuccess"
          class="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg"
        >
          Profile updated successfully!
        </div>
        <div
          v-if="saveError"
          class="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
        >
          {{ saveError }}
        </div>

        <div class="mt-6 flex space-x-3">
          <button type="submit" :disabled="saving" class="btn-primary">
            {{ saving ? "Saving..." : "Save Changes" }}
          </button>
          <button type="button" @click="resetForm" class="btn-outline">
            Cancel
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { useHospitalStore } from "../../stores/hospital";

const hospitalStore = useHospitalStore();

const loading = ref(false);
const error = ref(null);
const saving = ref(false);
const saveSuccess = ref(false);
const saveError = ref(null);

const form = reactive({
  name: "",
  email: "",
  address: "",
  city: "",
  phone: "",
  registration_number: "",
});

const original = ref({});

const loadProfile = async () => {
  loading.value = true;
  error.value = null;
  try {
    await hospitalStore.fetchProfile();
    const profile = hospitalStore.profile;
    if (profile) {
      Object.assign(form, profile);
      original.value = { ...profile };
    }
  } catch (err) {
    error.value = "Failed to load profile.";
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  saving.value = true;
  saveSuccess.value = false;
  saveError.value = null;
  try {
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
    await hospitalStore.updateProfile(changed);
    original.value = { ...form };
    saveSuccess.value = true;
    setTimeout(() => (saveSuccess.value = false), 3000);
  } catch (err) {
    saveError.value = hospitalStore.error || "Update failed.";
  } finally {
    saving.value = false;
  }
};

const resetForm = () => {
  Object.assign(form, original.value);
};

onMounted(loadProfile);
</script>
