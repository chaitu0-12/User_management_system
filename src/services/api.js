// src/services/api.js
import axios from 'axios';
import { extractUsers } from './userResponse';

// Axios instance with base URL from Vite env
const apiBaseUrl = import.meta.env.VITE_API_URL?.trim();
const api = axios.create({
  baseURL: apiBaseUrl,
  // credentials not needed for now
});

api.interceptors.request.use((config) => {
  if (import.meta.env.PROD && !apiBaseUrl) {
    throw new Error('VITE_API_URL is not configured. Set it to your deployed backend URL in Netlify and redeploy.');
  }
  return config;
});

// Interceptor for catching errors (optional)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Pass the error forward; UI can read error.response?.data?.message
    return Promise.reject(error);
  }
);

export const getUsers = async (params) => {
  const response = await api.get('/api/users', { params }); // params: {search, status}
  return { ...response, data: extractUsers(response.data) };
};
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
