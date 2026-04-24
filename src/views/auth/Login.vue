<template>
  <div>
    <h2 class="text-center text-3xl font-extrabold text-gray-900">Sign in to your account</h2>
    <form class="mt-8 space-y-6" @submit.prevent="handleLogin">
      <div class="rounded-md shadow-sm -space-y-px">
        <div>
          <label for="email" class="sr-only">Email address</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
            placeholder="Email address"
          />
        </div>
        <div>
          <label for="password" class="sr-only">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
            placeholder="Password"
          />
        </div>
      </div>
       <!-- Error message display -->
      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <span class="block sm:inline">{{ error }}</span>
      </div>

      <div>
        <button
          type="submit"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Sign in
        </button>
      </div>
      <div class="text-sm text-center">
        <router-link to="/register" class="font-medium text-blue-600 hover:text-blue-500">
          Don't have an account? Register
        </router-link>
      </div>
    </form>
  </div>
</template>

<!-- <script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const authStore = useAuthStore();
const router = useRouter();
const email = ref('');
const password = ref('');
const error = ref('');

const handleLogin = async () => {
  error.value = '';
  const result = await authStore.login({ email: email.value, password: password.value });
  console.log('Login result:', result);
  console.log('authStore.role:', authStore.role);
  if (result.success) {
    const role = authStore.role;
     console.log('Role variable before push:', role);
//     router.push(`/${role}`);
//   } else {
//     error.value = result.message;
//   }
// };
if (!role) {
      console.error('Role is empty!');
      error.value = 'Login succeeded but role missing.';
      return;
    }
    router.push(`/${role}`);
    console.log('Push executed with path:', `/${role}`);
  } else {
    error.value = result.message;
  }
};
</script> -->

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const authStore = useAuthStore();
const router = useRouter();
const email = ref('');
const password = ref('');
const error = ref('');

const handleLogin = async () => {
  error.value = '';
  const result = await authStore.login({ email: email.value, password: password.value });
  console.log('Login result:', result);
  console.log('authStore.role after login:', authStore.role);
  
  if (result.success) {
    const role = authStore.role;
    console.log('Role variable before push:', role);
    if (!role) {
      console.error('Role is empty!');
      error.value = 'Login succeeded but role missing.';
      return;
    }
    console.trace('About to push to:', `/${role}`);
    router.push(`/${role}`);
  } else {
    error.value = result.message;
  }
};
</script>