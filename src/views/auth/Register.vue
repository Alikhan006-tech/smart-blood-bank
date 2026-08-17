<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full">
      <div class="text-center">
        <div class="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 text-primary-600 mb-4">
          <svg class="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
          </svg>
        </div>
        <h2 class="text-3xl font-extrabold text-gray-900">Create Account</h2>
        <p class="mt-2 text-sm text-gray-600">Join our life‑saving community</p>
      </div>

      <form class="mt-8 space-y-6" @submit.prevent="handleRegister">
        <div class="space-y-4">
          <!-- Basic fields -->
          <div>
            <label class="block text-sm font-medium text-gray-700">Full Name / Hospital Name</label>
            <input v-model="form.name" type="text" required class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Email</label>
            <input v-model="form.email" type="email" required class="input-field" />
          </div>

          <!-- Password with Eye Toggle -->
          <div>
            <label class="block text-sm font-medium text-gray-700">Password</label>
            <div class="relative">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                class="input-field pr-10"
                placeholder="Min 6 characters"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <EyeIcon v-if="!showPassword" class="h-5 w-5" />
                <EyeSlashIcon v-else class="h-5 w-5" />
              </button>
            </div>
          </div>

          <!-- Confirm Password with Eye Toggle -->
          <div>
            <label class="block text-sm font-medium text-gray-700">Confirm Password</label>
            <div class="relative">
              <input
                v-model="form.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                required
                class="input-field pr-10"
                placeholder="Re-enter your password"
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
              >
                <EyeIcon v-if="!showConfirmPassword" class="h-5 w-5" />
                <EyeSlashIcon v-else class="h-5 w-5" />
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Register as</label>
            <select v-model="form.role" required class="input-field">
              <option value="donor">Donor</option>
              <option value="hospital">Hospital</option>
            </select>
          </div>

          <!-- Donor-specific fields -->
          <template v-if="form.role === 'donor'">
            <div>
              <label class="block text-sm font-medium text-gray-700">Blood Group</label>
              <select v-model="form.blood_group" required class="input-field">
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
              <label class="block text-sm font-medium text-gray-700">City</label>
              <input v-model="form.city" type="text" required class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Phone</label>
              <input v-model="form.phone" type="tel" required class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Date of Birth</label>
              <input v-model="form.date_of_birth" type="date" class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Weight (kg)</label>
              <input v-model.number="form.weight" type="number" step="0.1" class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Referrer Email (optional)</label>
              <input v-model="form.referrer_email" type="email" class="input-field" placeholder="If someone referred you" />
            </div>
          </template>

          <!-- Hospital-specific fields -->
          <template v-if="form.role === 'hospital'">
            <div>
              <label class="block text-sm font-medium text-gray-700">City</label>
              <input v-model="form.city" type="text" required class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Phone</label>
              <input v-model="form.phone" type="tel" required class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Address</label>
              <textarea v-model="form.address" rows="2" class="input-field"></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Registration Number (Optional)</label>
              <input v-model="form.registration_number" type="text" class="input-field" />
            </div>
          </template>
        </div>

        <div v-if="error" class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {{ error }}
        </div>

        <button type="submit" class="btn-primary w-full">Register</button>

        <div class="text-sm text-center">
          <router-link to="/login" class="font-medium text-primary-600 hover:text-primary-500 transition-colors">
            Already have an account? Sign in
          </router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import { EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline';

const router = useRouter();
const authStore = useAuthStore();
const error = ref('');

// Toggle states for password visibility
const showPassword = ref(false);
const showConfirmPassword = ref(false);

const form = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'donor',
  // donor fields
  blood_group: '',
  city: '',
  phone: '',
  date_of_birth: '',
  weight: null,
  // hospital fields
  address: '',
  registration_number: '',
  // referral field
  referrer_email: '',
});

const handleRegister = async () => {
  error.value = '';

  // Validate password match
  if (form.password !== form.confirmPassword) {
    error.value = 'Passwords do not match.';
    return;
  }

  if (form.password.length < 6) {
    error.value = 'Password must be at least 6 characters long.';
    return;
  }

  const payload = {
    name: form.name,
    email: form.email,
    password: form.password,
    role: form.role,
  };

  if (form.role === 'donor') {
    if (!form.blood_group || !form.city || !form.phone) {
      error.value = 'Please fill all donor details (blood group, city, phone)';
      return;
    }
    payload.blood_group = form.blood_group;
    payload.city = form.city;
    payload.phone = form.phone;
    payload.date_of_birth = form.date_of_birth || null;
    payload.weight = form.weight || null;
    payload.referrer_email = form.referrer_email || null;
  } else if (form.role === 'hospital') {
    if (!form.city || !form.phone) {
      error.value = 'Please fill hospital city and phone';
      return;
    }
    payload.city = form.city;
    payload.phone = form.phone;
    payload.address = form.address || null;
    payload.registration_number = form.registration_number || null;
  }

  const result = await authStore.register(payload);
  if (result.success) {
    router.push('/');
  } else {
    error.value = result.message;
  }
};
</script>