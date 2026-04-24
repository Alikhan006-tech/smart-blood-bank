import apiClient from './apiClient';

export const createDonorRequest = (data) => apiClient.post('/requests/donor', data);
export const getMyRequests = () => apiClient.get('/requests/donor');
export const getRequestMatches = (requestId) => apiClient.get(`/requests/${requestId}/matches`);