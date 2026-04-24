import apiClient from './apiClient';

// export const login = (email, password) => {
//   return apiClient.post('/auth/login', { email, password });
// };
export const login = (email, password) => {
  console.log('Login URL:', apiClient.defaults.baseURL + '/auth/login');
  return apiClient.post('/auth/login', { email, password });
};

export const register = (userData) => {
  return apiClient.post('/auth/register', userData);
};

export const getProfile = () => {
  return apiClient.get('/auth/me');
};