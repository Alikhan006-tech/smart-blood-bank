import { defineStore } from 'pinia';
import * as authService from '../services/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('token') || null,
    role: null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  actions: {
    setToken(token) {
      this.token = token;
      localStorage.setItem('token', token);
    },
    setUser(userData) {
      console.log('setUser called with:', userData);
      this.user = userData;
      this.role = userData?.role;
      console.log('role set to:', this.role);
    },
    async login(credentials) {
      try {
        const response = await authService.login(credentials.email, credentials.password);
        console.log('Raw login response:', response);
        console.log('Response data:', response.data);
        const { token, ...user } = response.data;
        console.log('Extracted user:', user);
        this.setToken(token);
        this.setUser(user);
        console.log('After setUser, role in store:', this.role);
        return { success: true };
      } catch (error) {
         console.error('Login error:', error);
        return { success: false, message: error.response?.data?.message || 'Login failed' };
      }
    },
    async register(userData) {
      try {
        const response = await authService.register(userData);
        const { token, ...user } = response.data;
        this.setToken(token);
        this.setUser(user);
        return { success: true };
      } catch (error) {
        return { success: false, message: error.response?.data?.message || 'Registration failed' };
      }
    },
    // async fetchUser() {
    //   if (!this.token) return;
    //   try {
    //     const response = await authService.getProfile();
    //     this.setUser(response.data);
    //   } catch (error) {
    //     this.logout();
    //   }
    // },
    async fetchUser() {
  if (!this.token) return;
  try {
    const response = await authService.getProfile();
    console.log('fetchUser success:', response.data);
    this.setUser(response.data);
  } catch (error) {
    console.error('fetchUser failed:', error);
    this.logout();
  }
},
    logout() {
      this.user = null;
      this.token = null;
      this.role = null;
      localStorage.removeItem('token');
    },
  },
});