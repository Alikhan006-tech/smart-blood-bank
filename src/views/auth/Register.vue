<template>
  <div>
    <h2 class="text-center text-3xl font-extrabold text-gray-900">Create a new account</h2>
    <form class="mt-8 space-y-6" @submit.prevent="handleRegister">
      <div class="space-y-4">
        <!-- Basic fields -->
        <div>
          <label class="block text-sm font-medium text-gray-700">Full Name / Hospital Name</label>
          <input
            v-model="form.name"
            type="text"
            required
            class="appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <input
            v-model="form.email"
            type="email"
            required
            class="appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Password</label>
          <input
            v-model="form.password"
            type="password"
            required
            class="appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700">Register as</label>
          <select
            v-model="form.role"
            required
            class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="donor">Donor</option>
            <option value="hospital">Hospital</option>
          </select>
        </div>

        <!-- Donor-specific fields -->
        <template v-if="form.role === 'donor'">
          <div>
            <label class="block text-sm font-medium text-gray-700">Blood Group</label>
            <select v-model="form.blood_group" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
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
            <input v-model="form.city" type="text" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Phone</label>
            <input v-model="form.phone" type="tel" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Date of Birth</label>
            <input v-model="form.date_of_birth" type="date" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Weight (kg)</label>
            <input v-model.number="form.weight" type="number" step="0.1" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
        </template>

        <!-- Hospital-specific fields -->
        <template v-if="form.role === 'hospital'">
          <div>
            <label class="block text-sm font-medium text-gray-700">City</label>
            <input v-model="form.city" type="text" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Phone</label>
            <input v-model="form.phone" type="tel" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Address</label>
            <textarea v-model="form.address" rows="2" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700">Registration Number (Optional)</label>
            <input v-model="form.registration_number" type="text" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
          </div>
        </template>
      </div>

      <div>
        <button
          type="submit"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Register
        </button>
      </div>
      <div class="text-sm text-center">
        <router-link to="/login" class="font-medium text-blue-600 hover:text-blue-500">
          Already have an account? Sign in
        </router-link>
      </div>
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {{ error }}
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const error = ref('')

const form = reactive({
  name: '',
  email: '',
  password: '',
  role: 'donor',
  // donor fields
  blood_group: '',
  city: '',
  phone: '',
  date_of_birth: '',
  weight: null,
  // hospital fields
  address: '',
  registration_number: ''
})

const handleRegister = async () => {
  error.value = ''
  // Build payload based on role
  const payload = {
    name: form.name,
    email: form.email,
    password: form.password,
    role: form.role
  }
  if (form.role === 'donor') {
    if (!form.blood_group || !form.city || !form.phone) {
      error.value = 'Please fill all donor details (blood group, city, phone)'
      return
    }
    payload.blood_group = form.blood_group
    payload.city = form.city
    payload.phone = form.phone
    payload.date_of_birth = form.date_of_birth || null
    payload.weight = form.weight || null
  } else if (form.role === 'hospital') {
    if (!form.city || !form.phone) {
      error.value = 'Please fill hospital city and phone'
      return
    }
    payload.city = form.city
    payload.phone = form.phone
    payload.address = form.address || null
    payload.registration_number = form.registration_number || null
    // For hospitals, we also need to send "hospital_name" or use name? The backend expects "name" as hospital name and also "hospital_name" fallback? Let's check donorController.js: it uses extra.name as hospital name if provided, otherwise name. So we can just send name.
  }
  const result = await authStore.register(payload)
  if (result.success) {
    router.push('/')
  } else {
    error.value = result.message
  }
}
</script>