<template>
  <aside class="w-64 bg-white shadow-md min-h-screen">
    <div class="p-4">
      <ul class="space-y-2">
        <!-- Donor Links -->
        <template v-if="role === 'donor'">
          <li>
            <router-link to="/donor" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Dashboard
            </router-link>
          </li>
          <li>
            <router-link to="/donor/profile" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Profile
            </router-link>
          </li>
          <li>
            <router-link to="/donor/history" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Donation History
            </router-link>
          </li>
        </template>

        <!-- Hospital Links -->
        <template v-if="role === 'hospital'">
          <li>
            <router-link to="/hospital" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Dashboard
            </router-link>
          </li>
          <li>
            <router-link to="/hospital/requests" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Blood Requests
            </router-link>
          </li>
          <li>
            <router-link to="/hospital/inventory" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Inventory
            </router-link>
          </li>
          <li>
            <router-link to="/hospital/profile" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Profile
            </router-link>
          </li>
        </template>

        <!-- Admin Links -->
        <template v-if="role === 'admin'">
          <li>
            <router-link to="/admin" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Dashboard
            </router-link>
          </li>
          <li>
            <router-link to="/admin/users" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Manage Users
            </router-link>
          </li>
          <li>
            <router-link to="/admin/reports" class="block p-2 rounded hover:bg-gray-100" active-class="bg-blue-100 text-blue-700">
              Reports
            </router-link>
          </li>
        </template>
      </ul>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()
const role = computed(() => authStore.role)
</script>