import apiClient from './apiClient';

export const getUsers = () => apiClient.get('/admin/users');
export const deleteUser = (userId) => apiClient.delete(`/admin/users/${userId}`);
export const getStats = () => apiClient.get('/admin/stats');