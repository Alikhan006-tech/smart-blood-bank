import { useAuthStore } from './auth';
import { defineStore } from 'pinia';
import * as hospitalService from '../services/hospital';

export const useHospitalStore = defineStore('hospital', {
  state: () => ({
    profile: null,
    inventory: [],
    requests: [],
    loading: false,
    error: null,
    matches: []
  }),
  actions: {
    // in actions
    async fetchMatches(requestId) {
      this.loading = true;
      this.error = null;
      try {
        const response = await hospitalService.getRequestMatches(requestId);
        this.matches = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch matches';
      } finally {
        this.loading = false;
      }
    },
    async fetchProfile() {
      this.loading = true;
      this.error = null;
      try {
        const response = await hospitalService.getProfile();
        this.profile = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch profile';
      } finally {
        this.loading = false;
      }
    },
    // async updateProfile(data) {
    //   this.loading = true;
    //   this.error = null;
    //   try {
    //     const response = await hospitalService.updateProfile(data);
    //     this.profile = response.data;
    //   } catch (error) {
    //     this.error = error.response?.data?.message || 'Failed to update profile';
    //   } finally {
    //     this.loading = false;
    //   }
    // },
   async updateProfile(data) {
            this.loading = true;
            this.error = null;
            try {
              const response = await hospitalService.updateProfile(data);
              this.profile = response.data;
              
              // Update auth store if name changed
              const authStore = useAuthStore();
              if (data.name && authStore.user) {
                authStore.user.name = data.name;
              }
              
              return response.data;
            } catch (error) {
              this.error = error.response?.data?.message || 'Failed to update profile';
            } finally {
              this.loading = false;
            }
          },
    async fetchInventory() {
      this.loading = true;
      this.error = null;
      try {
        const response = await hospitalService.getInventory();
        this.inventory = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch inventory';
      } finally {
        this.loading = false;
      }
    },
    async updateInventory(data) {
      this.loading = true;
      this.error = null;
      try {
        const response = await hospitalService.updateInventory(data);
        const index = this.inventory.findIndex(item => item.blood_group === data.blood_group);
        if (index !== -1) {
          this.inventory[index].units = response.data.units;
          this.inventory[index].last_updated = response.data.last_updated;
        }
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to update inventory';
      } finally {
        this.loading = false;
      }
    },
    async fetchRequests() {
      this.loading = true;
      this.error = null;
      try {
        const response = await hospitalService.getRequests();
        this.requests = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch requests';
      } finally {
        this.loading = false;
      }
    },
    async createRequest(data) {
      this.loading = true;
      this.error = null;
      try {
        const response = await hospitalService.createRequest(data);
        this.requests.unshift(response.data);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to create request';
      } finally {
        this.loading = false;
      }
    },
    async updateRequestStatus(id, status) {
      this.loading = true;
      this.error = null;
      try {
        await hospitalService.updateRequestStatus(id, status);
        const request = this.requests.find(r => r.id === id);
        if (request) request.status = status;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to update request';
      } finally {
        this.loading = false;
      }
    },
    async recordDonation(data) {
      this.loading = true;
      this.error = null;
      try {
        await hospitalService.recordDonation(data);
        await this.fetchInventory(); // refresh inventory after donation
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to record donation';
      } finally {
        this.loading = false;
      }
    },
  },
});