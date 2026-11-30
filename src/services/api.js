import axios from "axios";
import { extractUsers } from "./userResponse";

const apiBaseUrl = import.meta.env.PROD
  ? ""
  : import.meta.env.VITE_API_URL?.trim() || "";

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export const getAssetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const origin = (apiBaseUrl || "").replace(/\/$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
};

export const getUsers = async (params) => {
  const response = await api.get("/api/users", { params });
  return { ...response, data: extractUsers(response.data) };
};

export const getUser = (id) => api.get(`/api/users/${id}`);

export const createUser = (formData) => api.post("/api/users", formData);

export const updateUser = (id, formData) =>
  api.put(`/api/users/${id}`, formData);

export const deleteUser = (id) => api.delete(`/api/users/${id}`);

export const toggleUserStatus = (id) => api.patch(`/api/users/${id}/status`);

export default api;
