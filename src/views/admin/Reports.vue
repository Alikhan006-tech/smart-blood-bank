<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Reports & Analytics</h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-4">Requests by Blood Group</h3>
        <div class="space-y-2">
          <div v-for="item in requestsByGroup" :key="item.group" class="flex justify-between">
            <span>{{ item.group }}</span>
            <span class="font-medium">{{ item.count }}</span>
          </div>
        </div>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-4">Top Donating Cities</h3>
        <div class="space-y-2">
          <div v-for="city in topCities" :key="city.name" class="flex justify-between">
            <span>{{ city.name }}</span>
            <span class="font-medium">{{ city.donations }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const requestsByGroup = [
  { group: 'A+', count: 24 },
  { group: 'A-', count: 8 },
  { group: 'B+', count: 17 },
  { group: 'B-', count: 5 },
  { group: 'O+', count: 32 },
  { group: 'O-', count: 12 },
  { group: 'AB+', count: 6 },
  { group: 'AB-', count: 2 }
]

const topCities = [
  { name: 'Islamabad', donations: 145 },
  { name: 'Rawalpindi', donations: 98 },
  { name: 'Lahore', donations: 76 }
]
</script>