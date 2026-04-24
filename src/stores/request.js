import { defineStore } from 'pinia';
import * as requestService from '../services/request';

export const useRequestStore = defineStore('request', {
  state: () => ({
    myRequests: [],
    matches: [],
    loading: false,
    error: null,
  }),
  actions: {
    async createDonorRequest(data) {
      this.loading = true;
      try {
        const response = await requestService.createDonorRequest(data);
        this.myRequests.unshift(response.data);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to create request';
      } finally {
        this.loading = false;
      }
    },
    async fetchMyRequests() {
      this.loading = true;
      try {
        const response = await requestService.getMyRequests();
        this.myRequests = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch requests';
      } finally {
        this.loading = false;
      }
    },
    async fetchMatches(requestId) {
      this.loading = true;
      try {
        const response = await requestService.getRequestMatches(requestId);
        this.matches = response.data;
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch matches';
      } finally {
        this.loading = false;
      }
    },
  },
});