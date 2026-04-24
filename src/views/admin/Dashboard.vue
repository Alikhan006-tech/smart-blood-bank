<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Admin Dashboard</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-2">Total Users</h3>
        <p class="text-3xl text-blue-600">158</p>
        <p class="text-sm text-gray-500">Donors: 120 | Hospitals: 38</p>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-2">Blood Requests</h3>
        <p class="text-3xl text-yellow-600">47</p>
        <p class="text-sm text-gray-500">Pending: 12 | Fulfilled: 35</p>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold mb-2">Total Blood Units</h3>
        <p class="text-3xl text-red-600">284</p>
      </div>
    </div>
    <!-- Recent activity placeholder -->
    <div class="mt-8">
      <h3 class="text-xl font-semibold mb-4">Recent Activity</h3>
      <div class="bg-white rounded-lg shadow divide-y">
        <div class="p-4">New donor registered: Ali Ishtiaq</div>
        <div class="p-4">Blood request fulfilled for City Hospital (A+)</div>
        <div class="p-4">Hospital Green Clinic added to system</div>
      </div>
    </div>
  </div>
</template>