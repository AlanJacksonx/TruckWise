import axios from 'axios';

// Usar VITE_API_URL ou fallback para local
export const API_URL = import.meta.env.VITE_API_URL || 'http://10.48.8.4:3000/api';

export const api = axios.create({
  baseURL: API_URL,
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('adminToken', token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem('adminToken');
  }
};
