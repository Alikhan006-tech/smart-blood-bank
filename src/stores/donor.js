import { useAuthStore } from './auth';
import { defineStore } from 'pinia';
import * as donorService from '../services/donor';

export const useDonorStore = defineStore('donor', {
  state: () => ({
    profile: null,
    history: [],
    eligibility: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchProfile() {
      this.loading = true;
      this.error = null;
      try {
        const response = await donorService.getProfile();
        this.profile = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch profile';
      } finally {
        this.loading = false;
      }
    },
    // async updateProfile(profileData) {
    //   this.loading = true;
    //   this.error = null;
    //   try {
    //     const response = await donorService.updateProfile(profileData);
    //     this.profile = response.data; // update with new data
    //   } catch (error) {
    //     this.error = error.response?.data?.message || 'Failed to update profile';
    //   } finally {
    //     this.loading = false;
    //   }
    // },
    // ... inside actions
    async updateProfile(profileData) {
      this.loading = true;
      this.error = null;
      try {
        const response = await donorService.updateProfile(profileData);
        this.profile = response.data;
        
        // Update auth store if name changed
        const authStore = useAuthStore();
        if (profileData.name && authStore.user) {
          authStore.user.name = profileData.name;
        }
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to update profile';
      } finally {
        this.loading = false;
      }
    },
    async fetchHistory() {
      this.loading = true;
      this.error = null;
      try {
        const response = await donorService.getDonationHistory();
        this.history = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch history';
      } finally {
        this.loading = false;
      }
    },
    async checkEligibility() {
      this.loading = true;
      this.error = null;
      try {
        const response = await donorService.checkEligibility();
        this.eligibility = response.data;
        // Also update the profile's is_eligible if needed
        if (this.profile) {
          this.profile.is_eligible = response.data.eligible;
        }
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to check eligibility';
      } finally {
        this.loading = false;
      }
    },
  },
});