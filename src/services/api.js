// src/services/api.js
import axios from 'axios';

// Axios instance with base URL from Vite env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // credentials not needed for now
});

// Interceptor for catching errors (optional)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Pass the error forward; UI can read error.response?.data?.message
    return Promise.reject(error);
  }
);

export const getUsers = (params) => api.get('/api/users', { params }); // params: {search, status}
export const getUser = (id) => api.get(`/api/users/${id}`);
export const createUser = (formData) => api.post('/api/users', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const updateUser = (id, formData) => api.put(`/api/users/${id}`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const deleteUser = (id) => api.delete(`/api/users/${id}`);
export const toggleUserStatus = (id) => api.patch(`/api/users/${id}/status`);

export default api;
