import axios from 'axios';

// Base URL is proxied by Vite dev server to backend
const api = axios.create({
  baseURL: '/api'
});

// Attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
