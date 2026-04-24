import axios from 'axios';
import { useAuthStore } from '../stores/auth';

const apiClient = axios.create({
  // baseURL: import.meta.env.VITE_API_BASE_URL,
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    const token = authStore.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling (optional)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Unauthorized – logout user
      const authStore = useAuthStore();
      authStore.logout();
      window.location = '/login';
    }
    return Promise.reject(error);
  }
);
console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL);

export default apiClient;