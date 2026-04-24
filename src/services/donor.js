import apiClient from './apiClient';

export const getProfile = () => {
  return apiClient.get('/donors/profile');
};

export const updateProfile = (profileData) => {
  return apiClient.put('/donors/profile', profileData);
};

export const getDonationHistory = () => {
  return apiClient.get('/donors/history');
};

export const checkEligibility = () => {
  return apiClient.post('/donors/check-eligibility');
};