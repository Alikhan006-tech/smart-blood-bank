import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './index.css'
import DefaultLayout from './layouts/DefaultLayout.vue'
import AuthLayout from './layouts/AuthLayout.vue'
import { useAuthStore } from './stores/auth'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

app.component('DefaultLayout', DefaultLayout)
app.component('AuthLayout', AuthLayout)
console.log('VITE_API_BASE_URL from main.js:', import.meta.env.VITE_API_BASE_URL);
// Restore authentication state before mounting
const authStore = useAuthStore(pinia)
authStore.fetchUser().finally(() => {
  app.mount('#app')
})