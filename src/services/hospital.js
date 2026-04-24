import apiClient from './apiClient';

// Profile
export const getProfile = () => apiClient.get('/hospitals/profile');
export const updateProfile = (data) => apiClient.put('/hospitals/profile', data);

// Inventory
export const getInventory = () => apiClient.get('/hospitals/inventory');
export const updateInventory = (data) => apiClient.put('/hospitals/inventory', data);

// Requests
export const getRequests = () => apiClient.get('/hospitals/requests');
export const createRequest = (data) => apiClient.post('/hospitals/requests', data);
export const updateRequestStatus = (id, status) => apiClient.put(`/hospitals/requests/${id}`, { status });

// Donations
export const recordDonation = (data) => apiClient.post('/hospitals/donations', data);
export const getRequestMatches = (requestId) => apiClient.get(`/requests/${requestId}/matches`);