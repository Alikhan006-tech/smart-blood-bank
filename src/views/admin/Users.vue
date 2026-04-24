<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Manage Users</h2>
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="user in users" :key="user.id">
            <td class="px-6 py-4 whitespace-nowrap">{{ user.id }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ user.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap">{{ user.email }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span :class="roleClass(user.role)">{{ user.role }}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <button class="text-blue-600 hover:text-blue-900 mr-2">Edit</button>
              <button class="text-red-600 hover:text-red-900">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
const users = [
  { id: 1, name: 'Ali Ishtiaq', email: 'ali.bsit924@iiu.edu.pk', role: 'donor' },
  { id: 2, name: 'City Hospital', email: 'city@hospital.com', role: 'hospital' },
  { id: 3, name: 'Admin User', email: 'admin@example.com', role: 'admin' }
]

const roleClass = (role) => {
  const base = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
  if (role === 'donor') return `${base} bg-green-100 text-green-800`
  if (role === 'hospital') return `${base} bg-blue-100 text-blue-800`
  return `${base} bg-purple-100 text-purple-800`
}
</script>