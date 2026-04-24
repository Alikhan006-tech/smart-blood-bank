import { defineStore } from 'pinia';
import * as adminService from '../services/admin';

export const useAdminStore = defineStore('admin', {
  state: () => ({
    users: [],
    stats: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchUsers() {
      this.loading = true;
      try {
        const response = await adminService.getUsers();
        this.users = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch users';
      } finally {
        this.loading = false;
      }
    },
    async deleteUser(userId) {
      this.loading = true;
      try {
        await adminService.deleteUser(userId);
        this.users = this.users.filter(u => u.id !== userId);
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to delete user';
      } finally {
        this.loading = false;
      }
    },
    async fetchStats() {
      this.loading = true;
      try {
        const response = await adminService.getStats();
        this.stats = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch stats';
      } finally {
        this.loading = false;
      }
    },
  },
});