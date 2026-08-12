import apiClient from './apiClient';

export const getNotifications = () => apiClient.get('/notifications');
export const markAsRead = (notificationId) => apiClient.put(`/notifications/${notificationId}/read`);
export const markAllAsRead = () => apiClient.put('/notifications/read-all');
export const deleteAll = () => apiClient.delete('/notifications');